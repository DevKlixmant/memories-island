$ARGUMENTS

Genera un plan en formato canónico siguiendo la **Guía de estructura .md** (`docs/GUIA-ESTRUCTURA-MD-PLANES.md`). Si tenés dudas sobre el formato, leela primero.

PASO 1 — DIAGNÓSTICO + PLAN
- Crea `docs/work/[FECHA-ACTUAL]/Desarrollo/PLAN-[NOMBRE-CORTO].md`.
- Antes de escribir el plan: si toca datos, leer el schema real en `supabase/migrations/*.sql` (tablas, columnas, enums) y las **RLS policies** por `couple_id` (memoria *"Leer el schema Supabase antes de cualquier plan"*), y citar archivo:línea reales (memoria *"Análisis línea por línea antes de plan o API"*).
- Aplicar el esqueleto canónico de la guía:
  - Header: Fecha, Archivo único afectado o "varios" + lista, Referencia (commit/plan previo si aplica), Estado global ⏸ PROPUESTA.
  - 🎯 **Objetivo** (1 párrafo: qué hace, qué NO toca).
  - 🔍 **Análisis previo** con tabla `| Bloque | Líneas/Tabla | Estado actual / qué falta |` con citas reales.
  - 📦 **Archivos involucrados** con tabla `| Archivo | Acción (CREAR/MODIFICAR/NO TOCAR) | Razón |`.
  - 🗄️ **SQL** (si aplica): bloque ```sql up + bloque ```sql down ejecutables (memoria *"Cambios de schema siempre con SQL + rollback"*). Incluir **siempre las RLS policies** de las tablas nuevas/modificadas (aislamiento por `couple_id`, permisos host vs invitada). Entregar el SQL para que el usuario lo aplique a mano; NO tocar `supabase/migrations/`.
  - 🔐 **Consideraciones de multi-tenancy / RLS** si toca datos: confirmar que toda tabla nueva lleva `couple_id` + policy, y que los permisos (host = CRUD, invitada = crear/editar sin eliminar) quedan en la DB, no solo en la UI.
  - 🧩 **Fases**:
    - Fase 0 — Decisiones pendientes (D1–DN con sugerencia + razón).
    - Fases 1..N-1 — implementación. Cada fase: emoji ⏸ en header, Líneas / Cambios / Riesgo / Rollback.
    - Fase N — `npm run build` + `npx tsc --noEmit` (typecheck) + commit + push, marcada ⏸ con disclaimer "espera autorización explícita" (memoria *"Commits y push solo con autorización explícita"*).
  - 📊 **Tabla resumen de impacto** + lista de archivos NO tocados (incluir siempre `supabase/migrations/`).
  - ✋ **Antes de arrancar — preguntas** repitiendo D1–DN + "¿Aplico todas las fases de corrido o paso por paso con QA?".

Espera mi "OK" + decisiones D1–DN cerradas para continuar.

PASO 2 — IMPLEMENTAR (después de mi OK)
- Aplicar fase por fase (o todas seguidas si lo autorizo).
- Después de cada fase aplicada, actualizar el .md:
  - Header de la fase a `### Fase X — {nombre} ✅ COMPLETADA ({fecha})`.
  - Bullet **Cambios aplicados:** con lo efectivamente editado.
  - Si hubo desviación → bullet **Desviación del plan:** con síntoma → causa → fix → lección (memoria *"Documentar cada fix/ajuste en el .md del plan"*).
  - Estado global del header al final del documento.
- Sigue las reglas del CLAUDE.md sin excepción (modo cirujano).
- Prohibido tocar `supabase/migrations/`, ejecutar `supabase db push/reset` o SQL directo contra la base — el usuario corre las migraciones a mano.
- `npm run build` + `npx tsc --noEmit` al final para verificar que compila y typecheckea.

PASO 3 — REPORTE
- Estado global del .md a "🟡 IMPLEMENTACIÓN COMPLETA" (si quedó pendiente la fase commit) o ✅ COMPLETADO (si ya hubo commit + push autorizado).
- Resumen al usuario: qué se hizo, archivos creados/modificados, **SQL de migración + RLS pendiente de ejecutar**, qué probar manualmente.
