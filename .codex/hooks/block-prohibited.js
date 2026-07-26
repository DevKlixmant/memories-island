#!/usr/bin/env node
/**
 * PreToolUse guard — control determinista de acciones sensibles.
 *
 * Contrato de hooks PreToolUse:
 *   - Recibe el evento como JSON por stdin: { tool_name, tool_input, ... }.
 *   - exit 0 sin stdout            -> permitir (sin ruido).
 *   - exit 2 + stderr              -> BLOQUEO DURO; stderr se le devuelve a Claude como motivo.
 *   - exit 0 + JSON en stdout con
 *     permissionDecision:"ask"     -> PEDIR CONFIRMACIÓN interactiva al usuario.
 *
 * Reglas (leídas de .claude/harness.config.json; si falta o no parsea, usa DEFAULTS):
 *   1) Edit/Write/MultiEdit sobre rutas protegidas       -> BLOQUEO DURO (exit 2).
 *   2) Bash que matchea blockCommands (regex)            -> BLOQUEO DURO (exit 2).
 *   3) Bash que matchea askCommands (regex)              -> ASK (confirmación interactiva).
 *
 * NO interviene sobre ninguna otra herramienta ni comando.
 * Portátil: parte del kit klix-agent-harness. La política vive en harness.config.json.
 */

const fs = require('fs');
const path = require('path');

// DEFAULTS = comportamiento klismsoft de referencia (fail-open si no hay config).
const DEFAULTS = {
  blockPaths: {
    exact: ['prisma/schema.prisma'],
    prefix: ['src/generated/prisma/'],
    rootRegex: ['^migration[^/]*\\.sql$'],
  },
  blockCommands: [
    {
      regex: '\\bnpx\\s+prisma\\b',
      reason:
        'BLOQUEADO: los comandos `npx prisma ...` los corre el usuario a mano (generate, db push, migrate, studio, etc.).',
    },
  ],
  askCommands: [
    { regex: '\\bgit\\s+commit\\b', reason: '`git commit` requiere tu confirmación explícita. ¿Autorizas este commit?' },
    { regex: '\\bgit\\s+push\\b', reason: '`git push` requiere tu confirmación explícita. ¿Autorizas este push?' },
  ],
};

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function block(msg) {
  process.stderr.write(msg + '\n');
  process.exit(2);
}

function ask(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: reason,
      },
    })
  );
  process.exit(0);
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

// Carga la política del proyecto; ante cualquier problema, usa DEFAULTS (fail-open).
function loadConfig() {
  try {
    const raw = fs.readFileSync(path.join(projectDir, '.claude', 'harness.config.json'), 'utf8');
    const cfg = JSON.parse(raw);
    return {
      blockPaths: cfg.blockPaths || DEFAULTS.blockPaths,
      blockCommands: cfg.blockCommands || DEFAULTS.blockCommands,
      askCommands: cfg.askCommands || DEFAULTS.askCommands,
    };
  } catch {
    return DEFAULTS;
  }
}

let evt;
try {
  evt = JSON.parse(readStdin() || '{}');
} catch {
  // Si no podemos parsear el evento, no bloqueamos (fail-open, no rompe el flujo).
  process.exit(0);
}

const cfg = loadConfig();
const tool = evt.tool_name || '';
const input = evt.tool_input || {};

// Ruta del archivo relativa a la raíz del repo, con separadores normalizados a "/".
function relPath(p) {
  if (!p) return '';
  const abs = path.isAbsolute(p) ? p : path.resolve(projectDir, p);
  return path.relative(projectDir, abs).split(path.sep).join('/');
}

// ---- Regla 1: rutas protegidas en Edit/Write/MultiEdit ----
if (tool === 'Edit' || tool === 'Write' || tool === 'MultiEdit') {
  const rel = relPath(input.file_path);
  const bp = cfg.blockPaths || {};

  for (const ex of bp.exact || []) {
    if (rel === ex) {
      block(`BLOQUEADO: ${ex} no se edita por automatización. Deja que el usuario lo haga a mano.`);
    }
  }
  for (const pre of bp.prefix || []) {
    if (rel.startsWith(pre)) {
      block(`BLOQUEADO: ${pre} está protegido (código generado / off-limits). No se edita a mano.`);
    }
  }
  for (const rx of bp.rootRegex || []) {
    if (new RegExp(rx, 'i').test(rel)) {
      block(`BLOQUEADO: ${rel} coincide con una ruta protegida de la raíz del repo. Requiere aprobación explícita.`);
    }
  }
}

// ---- Regla 2 y 3: comandos Bash ----
if (tool === 'Bash') {
  const cmd = String(input.command || '');

  for (const bc of cfg.blockCommands || []) {
    if (new RegExp(bc.regex).test(cmd)) block(bc.reason || 'BLOQUEADO: comando no permitido por la política del proyecto.');
  }
  for (const ac of cfg.askCommands || []) {
    if (new RegExp(ac.regex).test(cmd)) ask(ac.reason || 'Este comando requiere tu confirmación explícita. ¿Lo autorizas?');
  }
}

// Todo lo demás se permite.
process.exit(0);
