# Guía de estructura de los `.md` de planes — memories-island

> Formato canónico que siguen los planes generados por `/crea`, `/mejora` y `/fix`, y que el
> agente `plan-architect-readonly` produce. El objetivo: que cualquier plan sea autocontenido,
> auditable y ejecutable en modo cirujano. Adaptada del arnés klix-agent-harness al stack
> Next.js App Router + TypeScript + Supabase de este proyecto.

## Dónde viven

```
docs/work/[YYYY-MM-DD]/
├─ Desarrollo/    PLAN-[nombre-corto].md      ← /crea (feature nueva)
├─ Mejoras/       MEJORA-[nombre-corto].md    ← /mejora (UI / refactor acotado)
├─ Correcciones/  FIX-[nombre-corto].md       ← /fix (bug)
└─ Analisis/      ANALISIS-[nombre-corto].md  ← /analisis (solo lectura, no toca código)
```

La fecha es la del día en que se crea el plan. Un plan por feature/fix; no acumular varios en un archivo.

---

## Esqueleto canónico (planes de desarrollo)

Un `PLAN-*.md` o `MEJORA-*.md` sigue este orden. Las secciones que no apliquen se omiten (no se dejan vacías con "sin cambios").

### Header

```
# [PLAN|MEJORA] — {título corto}

**Fecha:** YYYY-MM-DD
**Estado global:** ⏸ PROPUESTA
**Archivo(s) afectado(s):** {uno, o "varios" + lista}
**Referencia:** {commit / plan previo / doc técnico, si aplica}
**Dependencias previas:** {fases o planes que deben estar cerrados antes}
```

Estados globales posibles: `⏸ PROPUESTA` → `🟡 EN IMPLEMENTACIÓN` → `🟡 IMPLEMENTACIÓN COMPLETA` (código listo, esperando QA/commit) → `✅ COMPLETADO` (QA aprobado + commit autorizado).

### §0 — Problema que resuelve

Narrativo (1–3 párrafos): qué duele hoy, qué queremos que pase. Tabla de modos/casos cuando aplique.

### §1 — Decisiones tomadas

Tabla `| # | Tema | Decisión |`. Solo decisiones ya cerradas. Las abiertas van a la Fase 0.

### §2 — Archivos a tocar

Tabla `| Archivo | Acción (CREAR/MODIFICAR/NO TOCAR) | Razón |` + lista explícita de **"Sin cambios"** (archivos que se leyeron pero no se tocan). Incluir siempre `supabase/migrations/` en la lista de NO TOCAR (los cambios de schema salen como SQL).

### §3 — UX

Subsecciones por flujo: qué ve el usuario (host / invitada), banners, botones, textos (copy pirata cuando aplique), estados vacío/cargando/error/éxito. Mobile-first: describir el layout a ~390px primero.

### §4 — Backend

Validaciones, transacción paso a paso, shape del payload y de la respuesta. Convención de respuesta: `{ success, data }` en éxito, `{ error }` en fallo. Indicar qué se apoya en **RLS** y qué en checks explícitos de código. Si hay cambio de datos, referenciar el SQL del §"SQL".

### §5 — Frontend

Estado derivado, `formValid`, payload que se envía, UI condicional por rol (host vs invitada), integración con TanStack Query (query keys, mutación, update optimista). Consumir tokens del tema, nunca colores hardcodeados.

### §SQL — Migración (si toca datos)

Bloque ```sql **up** + bloque ```sql **down**, ejecutables. **Incluir siempre las RLS policies** de las tablas nuevas/modificadas (aislamiento por `couple_id`, permisos host/invitada). El usuario aplica la migración a mano; el plan NO toca `supabase/migrations/`.

### §6 — QA

Criterios de aceptación numerados `CA-Fx-N` con checkbox `[ ]`. Cada CA debe ser verificable manualmente (pasos + resultado esperado). Los `[ ]` pasan a `[x]` **solo** cuando el usuario aprueba (regla 5 de la metodología).

### §7 — Rollback

Pasos concretos para revertir (código + SQL down + qué datos quedan).

### §8 — Plan de trabajo

Lista numerada de fases: aprobación → backend → frontend → QA → changelog → (build + `tsc --noEmit`) → commit/push con autorización explícita. Cada fase con emoji de estado en su header.

### §9 — Changelog

`YYYY-MM-DD → evento → detalle`. Se actualiza automáticamente tras cada fase o fix (regla 2 de la metodología).

---

## Variante FIX

Un `FIX-*.md` reemplaza §0–§5 por:

- 🐞 **Bug** — archivo:línea, repro mínimo, esperado vs observado, impacto.
- 🔬 **Causa raíz** — análisis línea por línea, una sola causa, fix que cierra el 100% (sin parches defensivos).
- ✏️ **Fix propuesto** — diff antes/después.
- 🗄️ **SQL** (si aplica) — up + down + RLS.
- **Riesgo + Rollback**, ✅ **Cómo verificar**, **build + commit/push** (⏸ hasta autorización).

## Variante ANÁLISIS

Un `ANALISIS-*.md` **no se implementa**: no lleva fases, rollback ni commit. Documenta cómo funciona algo HOY en el código real. Ver el esqueleto completo dentro de `.claude/commands/analisis.md` (§1 resumen ejecutivo … §13 referencias). Regla dura: nunca modificar código durante un análisis; los bugs encontrados se documentan en §11 y se arreglan aparte con `/fix`.

---

## Convenciones de escritura

- **Tablas pipe-simple** (`| a | b |`), no HTML.
- **Citas de código exactas**: `archivo.tsx:123` o rango `archivo.ts:120-145`. Verificadas con Read/grep antes de escribir — nunca inventar líneas.
- **Emojis de sección permitidos** en los `.md` (🎯 🔍 📦 🗄️ 🧩 📊 ✋ 🐞 🔬). La prohibición de emojis aplica a la **UI de producción**, no a estos documentos.
- **Prohibido**: secciones tipo "Qué cambió de V2 a V3", "Decisiones cerradas para auditoría", fases con cuerpo "sin cambios", estimación de tiempo como sección propia, mezclar análisis libre dentro del plan.
