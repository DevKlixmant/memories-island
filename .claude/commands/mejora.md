$ARGUMENTS

Genera un plan en formato canónico siguiendo la **Guía de estructura .md** (`docs/GUIA-ESTRUCTURA-MD-PLANES.md`). Si tenés dudas sobre el formato, leela primero.

PASO 1 — DIAGNÓSTICO + PLAN
- Crea `docs/work/[FECHA-ACTUAL]/Mejoras/MEJORA-[NOMBRE-CORTO].md`.
- Antes de escribir el plan: leer el archivo a mejorar línea por línea y citar archivo:línea reales (memoria *"Análisis línea por línea antes de plan o API"*).
- Si la mejora es UI/UX: invocar el skill `frontend-design` antes de proponer rediseños (memoria *"Usar skill frontend-design para tareas UI/UX"*).
- Aplicar el esqueleto canónico de la guía:
  - Header: Fecha, Archivo único afectado + N líneas, **Referencia visual obligatoria** (commit V5, plan previo, etc.), Estado global ⏸ PROPUESTA.
  - 🎯 **Objetivo** (1 párrafo: qué hace, qué NO toca). Citar siempre las dos memorias relevantes:
    - Memoria *"Modo cirujano UI/UX = cambios mínimos de clases"* (si es UI).
    - Memoria *"Todo componente Tailwind debe ser responsive"* (si es UI).
  - 🔍 **Diagnóstico** con tabla `| Bloque | Líneas | Síntoma visual |` con citas reales de clases actuales.
  - **Lo que NO se toca** (lista explícita: lógica, schema, API externa, componentes hijos fuera de scope).
  - 🧩 **Fases**:
    - Fase 0 — Decisiones pendientes (D1–DN con sugerencia + razón). Siempre incluir D para paleta primaria, jerarquía de botones y saturación de pills si aplica.
    - Fases 1..N-1 — implementación. Cada fase: emoji ⏸ en header, Líneas / Cambios (formato `antes → después` con clases concretas) / Riesgo / Rollback.
    - **Cada fase de UI** es **mobile-first**: diseñar primero para móvil (~390px) y luego escalar con `sm/md/lg`. Si los cambios son grandes, una fase aparte de "Correcciones responsive". La UI debe consumir los tokens/CSS variables del tema activo (nunca colores hardcodeados) — ver `docs/DESIGN-SYSTEM.md`.
    - Fase N — `npm run build` + `npx tsc --noEmit` + commit + push, marcada ⏸ con disclaimer "espera autorización explícita" (memoria *"Commits y push solo con autorización explícita"*).
  - 📊 **Tabla resumen de impacto** + lista de archivos NO tocados (incluir siempre `supabase/migrations/`, APIs no relevantes, componentes hijos).
  - ✋ **Antes de arrancar — preguntas** repitiendo D1–DN + "¿Aplico todas las fases de corrido o paso por paso con QA tuya entre cada una?".

Espera mi "OK" + decisiones D1–DN cerradas para continuar.

PASO 2 — APLICAR (después de mi OK)
- Modo cirujano UI: SOLO cambios de clases Tailwind sobre el árbol DOM existente. NO renombrar componentes, NO cambiar `<div>` por `<article>`, NO meter `grid-cols-12` nuevos sin justificación, NO refactor estructural.
- Aplicar fase por fase (o todas seguidas si lo autorizo).
- Después de cada fase aplicada, actualizar el .md:
  - Header de la fase a `### Fase X — {{nombre}} ✅ COMPLETADA ({{fecha}})`.
  - Bullet **Cambios aplicados:** con clases reales editadas (antes → después).
  - Si hubo desviación o fix extra → bullet **Desviación del plan:** con síntoma → causa → fix → lección (memoria *"Documentar cada fix/ajuste en el .md del plan"*).
  - Estado global del header al final.
- Sigue las reglas del CLAUDE.md sin excepción.
- Prohibido tocar `supabase/migrations/`, ejecutar `supabase db push/reset` o SQL directo contra la base.
- `npm run build` + `npx tsc --noEmit` al final para verificar que compila y typecheckea.

PASO 3 — REPORTE
- Estado global del .md a "🟡 IMPLEMENTACIÓN COMPLETA" (esperando autorización commit) o ✅ COMPLETADO.
- Resumen al usuario: qué se hizo, antes vs después (clases / espaciado / paleta), qué verificar visualmente en mobile/tablet/desktop, build status.
- Recordar que **build pasa ≠ funciona visual** (memoria *"Modo cirujano UI/UX"*) — pedir QA visual del usuario.
