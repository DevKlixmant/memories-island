$ARGUMENTS

Genera un **análisis técnico de un sistema/módulo existente** en formato canónico. A diferencia de `/crea`, `/mejora` y `/fix`, este comando **NO modifica código** — solo documenta cómo funciona algo HOY en el código real.

Para el formato base, leer la **Guía de estructura .md** (`docs/GUIA-ESTRUCTURA-MD-PLANES.md`) y aplicar las adaptaciones de este comando.

---

PASO 1 — INVESTIGACIÓN (solo lectura)

- **Antes de escribir nada**, mapear el sistema con código en mano. Memoria *"Análisis línea por línea antes de plan o API"*.
- Estrategia recomendada:
  1. `find` + `grep` para descubrir rutas/route handlers, server actions, componentes y tablas referenciadas.
  2. Leer los archivos núcleo línea por línea (no skim).
  3. Leer planes previos en `docs/work/` que toquen el sistema — verificar plan vs código real (el plan puede divergir).
  4. Para el schema, leer `supabase/migrations/*.sql` (tablas, enums, **RLS policies** por `couple_id`) — citar tablas/columnas desde ahí y desde el código consumidor.
- Si el alcance es ambiguo, preguntar al usuario antes de arrancar (qué subsistemas incluir, profundidad esperada).

PASO 2 — ESCRIBIR EL .MD

- Crear `docs/work/[FECHA-ACTUAL]/Analisis/ANALISIS-[NOMBRE-CORTO].md`.
- Aplicar el **esqueleto de análisis** (sección §Esqueleto abajo).
- Cumplir las convenciones de la guía canónica: tablas pipe-simple, emojis de sección permitidos, citas `archivo.tsx:123` exactas (rango si abarca varias líneas).
- **NO** incluir fases, rollback, ni "build + commit + push". El análisis no se "aplica".
- Estado global en el header: `🔍 ANÁLISIS` mientras se redacta, `✅ ANÁLISIS COMPLETO` al cerrar.

PASO 3 — ENTREGA

- Pegar al usuario el resumen ejecutivo (sección 1 del .md) + ruta del archivo creado.
- Si descubriste **gotchas / inconsistencias** notables, mencionarlas explícitamente en el mensaje de entrega (no enterrarlas solo en el .md).
- Ofrecer próximos pasos: `/mejora` para corregir un punto, `/fix` para un bug encontrado, `/crea` para una feature derivada — el usuario decide.

---

## Esqueleto del .md de análisis (copiar tal cual y rellenar)

```markdown
# Análisis — {{Nombre del sistema/módulo}}

**Fecha:** {{YYYY-MM-DD}}
**Sistema analizado:** {{descripción corta — ej. "Flujo de la búsqueda del tesoro (onboarding de la invitada)"}}
**Alcance:** {{qué cubre + qué NO cubre}}
**Estado del sistema en código:** {{🟢 producción | 🟡 parcial | 🔴 legacy | 🟣 en migración}}
**Estado del análisis:** 🔍 ANÁLISIS | ✅ ANÁLISIS COMPLETO
**Planes relacionados:** {{lista de .md en docs/work/ que tocan este sistema}}

---

## 🗺️ 1. Resumen ejecutivo

{{3-6 bullets de alto nivel: qué hace el sistema, dónde vive, quién lo dispara, qué produce, estado actual de migración o salud, gotchas más graves.}}

---

## 🎯 2. Alcance

**Cubre:**
- {{subsistema/flujo}}
- {{...}}

**NO cubre (explícito):**
- {{lo que se quedó fuera y por qué — flujos legacy, módulos hermanos, etc.}}

---

## 🔄 3. Flujo end-to-end

Narrativo paso a paso desde el evento inicial hasta el estado final. Citar `archivo:línea` en cada paso clave.

### 3.1 Diagrama ASCII

\```
┌─────────────┐    POST /api/x     ┌──────────────┐
│   Usuario   │──────────────────► │  route.ts    │
│   (UI)      │                    │              │
└─────────────┘                    └──────┬───────┘
                                          │ tx / RLS
                                          ▼
                                   ┌──────────────┐
                                   │  tabla foo   │
                                   └──────────────┘
\```

### 3.2 Paso a paso

1. {{Acción del usuario}} — `componente.tsx:123-140`.
2. {{Llamada al endpoint}} — `route.ts:50-80`.
3. {{Lógica de transición}} — `route.ts:200-250`.
4. ...

---

## 📥 4. Input del sistema

**Pregunta clave:** ¿qué dato dispara el flujo? (`couple_id`, `user_id`, `puzzle_id`, `memory_id`, etc.).

- **Endpoint de entrada:** `route.ts:linea` (método HTTP).
- **Payload requerido:**

| Campo | Tipo | Origen | Notas |
|---|---|---|---|
| `foo_id` | int | UI | requerido |
| `bar` | array | UI | opcional |

- **Tabla "input" real:** {{cuál es la tabla que el endpoint toma como referencia principal}}.
- **Campos no usados (muertos):** {{si hay columnas declaradas pero sin lectura/escritura — citarlas con archivo:línea del schema o del plan que las propuso}}.

---

## ⚙️ 5. Máquinas de estado

### 5.1 `{{tabla}}.estado`

**Enum:** `valor1 | valor2 | valor3 | ...` (definido en `archivo:linea`).

**Diagrama de transiciones:**

\```
  ┌──────────┐    evento X    ┌──────────────┐
  │ valor1   │───────────────►│   valor2     │
  └──────────┘                └──────┬───────┘
                                     │ evento Y
                                     ▼
                              ┌──────────────┐
                              │   valor3     │
                              └──────────────┘
\```

**Tabla de transiciones:**

| Desde | A | Disparador | Condición | Archivo:línea |
|---|---|---|---|---|
| `valor1` | `valor2` | POST /api/foo | siempre | `route.ts:257` |
| `valor2` | `valor3` | PUT /api/bar | `cant >= total` | `route.ts:454-459` |

### 5.2 `{{otra_tabla}}.estado` (si aplica)

(repetir formato)

---

## 🔌 6. Endpoints API

| Archivo | Método | Hace | Payload | Validaciones |
|---|---|---|---|---|
| `app/api/x/route.ts` | POST | {{resumen}} | `{ foo, bar }` | {{validación clave}} |
| `app/api/x/[id]/route.ts` | DELETE | revierte | param `id`, body `{ motivo }` | solo si estado=X |
| ... | ... | ... | ... | ... |

> Incluir también **server actions** relevantes (`app/**/actions.ts`) y las lecturas directas a Supabase desde server components. Anotar qué endpoints/acciones dependen de RLS vs. de checks explícitos en código.

**Endpoints auxiliares no profundizados** (mencionar si existen pero no se leyeron a fondo):
- `archivo.ts` — {{rol estimado}}

---

## 🗄️ 7. Tablas Postgres / Supabase involucradas

| Tabla | Rol | Campos clave | FK relevantes | RLS policy |
|---|---|---|---|---|
| `foo` | tabla principal | `id, couple_id, estado, ...` | `→ bar.id` | `couple_id = couple del user` |
| `foo_pivot_bar` | M:N | `foo_id, bar_id` | — | vía join a `foo` |
| ... | ... | ... | ... | ... |

**Enums citados:** lista plana de enums encontrados con sus valores.

---

## 🖥️ 8. Componentes UI

| Archivo | Líneas | Rol |
|---|---|---|
| `components/X/Foo.tsx` | 1234 | Vista principal — botón disparador en `:567` |
| `components/Y/Modal.tsx` | 567 | Wizard de 3 pasos — submit en `:400-560` |
| ... | ... | ... |

---

## 👤 9. Interacciones de usuario

Paso a paso de lo que **ve y hace** el usuario (host, invitada). Sin tecnicismo, narrativo:

1. Usuario entra a {{ruta UI}}.
2. Ve {{qué}}.
3. Click en {{botón}} → se abre {{modal}}.
4. {{...}}

---

## 📦 10. Submódulos relacionados

(Storage de fotos, progreso de puzzles, apertura del cofre, temas, etc. — cualquier sistema que se dispara en cascada al ejecutar este flujo)

### 10.1 {{Submódulo A}}

- **Tablas:** {{...}}
- **Endpoints:** {{...}}
- **Cuándo se dispara:** {{atomico con TX principal | paso aparte del frontend | job en background}}
- **Riesgo de inconsistencia:** {{descripción si aplica}}

### 10.2 {{Submódulo B}}

(idem)

---

## ⚠️ 11. Gotchas / inconsistencias / deuda técnica

Lista numerada, cada item con: síntoma → causa → impacto. Citar archivo:línea.

1. **{{Título corto}}.** {{Descripción}}. Cita: `archivo:línea`. Impacto: {{alto/medio/bajo}}.
2. {{...}}
3. {{...}}

---

## 🗺️ 12. Hueco de cobertura

Lo que **NO** se leyó a fondo en este análisis (endpoints auxiliares, casos borde, ramas legacy). Para que el siguiente análisis pueda continuar sin redescubrir.

- {{archivo}} — {{razón por la que se omitió}}

---

## 📚 13. Referencias

- Plan padre: `docs/work/...md`
- Fase relacionada: `docs/work/...md`
- Análisis previos: `docs/work/...md`
- Memoria del proyecto: *"Nombre exacto"*

---

## 🔚 Conclusión

{{1 párrafo}}: salud general del sistema, recomendaciones de alto nivel (sin convertir esto en un plan — solo señalar dónde harían falta `/mejora` o `/fix`). Si el sistema está en migración, decir qué falta para cerrarla.
```

---

## Variaciones según el tipo de análisis

- **Análisis de sistema completo** (ej. búsqueda del tesoro + apertura del cofre): aplicar todas las secciones.
- **Análisis de un módulo pequeño** (un endpoint, un componente): saltar §10 y §12 si no aplican.
- **Análisis comparativo** (flujo viejo vs nuevo): duplicar §3, §5 y §6 con sub-secciones "Antes" / "Ahora".
- **Análisis de auditoría** (buscar bugs): poner más peso en §11 — puede ser la sección más larga.

---

## Reglas duras

- **NUNCA modificar código** durante un `/analisis`. Si encuentras un bug obvio, lo documentas en §11 — no lo arreglas. Para arreglar: usuario debe pedir `/fix` aparte.
- **NUNCA inventar archivos o líneas.** Toda cita debe ser verificada con Read/grep antes de escribirla.
- **Verificar plan vs código.** Si un plan dice "FASE X está completada" pero el código no la tiene, anotarlo como inconsistencia en §11.
- **Honestidad sobre cobertura.** Si un endpoint no se leyó completo, decirlo en §12. No fingir cobertura total.
- Modo cirujano sigue aplicando: cero edición de código colateral.
