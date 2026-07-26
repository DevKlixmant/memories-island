$ARGUMENTS

Genera un fix en formato canónico siguiendo la **Guía de estructura .md** (`docs/GUIA-ESTRUCTURA-MD-PLANES.md`). Si tenés dudas sobre el formato, leela primero.

PASO 1 — DIAGNÓSTICO
- Crea `docs/work/[FECHA-ACTUAL]/Correcciones/FIX-[NOMBRE-CORTO].md`.
- Antes de escribir el fix: leer el archivo afectado línea por línea y citar archivo:línea reales (memoria *"Análisis línea por línea antes de plan o API"*). Cero `TODO verificar`.
- Si el bug toca datos: leer el schema real en `supabase/migrations/*.sql` y las RLS policies antes (memoria *"Leer el schema Supabase antes de cualquier plan"*). Si el bug es de aislamiento/permisos, revisar la policy por `couple_id` como sospechosa #1.
- Aplicar el esqueleto canónico de la guía (variante FIX):
  - Header: Fecha, Archivo afectado + línea exacta, Estado global ⏸ ANÁLISIS / 🟡 EN CURSO / ✅ CORREGIDO.
  - 🐞 **Bug**: archivo:línea, repro mínimo (pasos), comportamiento esperado vs observado, impacto en producción (qué se rompe / qué muestra mal).
  - 🔬 **Causa raíz**: análisis línea por línea citando código real. Por qué se rompe. Si hay múltiples rutas posibles, identificar **una sola causa** y dar el fix que cierra el 100% (memoria *"Soluciones completas, no parches defensivos"*).
  - ✏️ **Fix propuesto**: diff antes / después con clases o lógica concretas. Si es UI, modo cirujano (memoria *"Modo cirujano UI/UX = cambios mínimos de clases"*).
  - 🗄️ **SQL** (si aplica): bloque ```sql up + bloque ```sql down (memoria *"Cambios de schema siempre con SQL + rollback"*), incluyendo RLS si el fix toca policies. NO ejecutar — entregar al usuario para que corra la migración a mano.
  - **Riesgo + Rollback** del fix.
  - ✅ **Cómo verificar**: pasos manuales reproducibles + criterio de aceptación.
  - **Build + commit + push** marcado ⏸ "espera autorización explícita" (memoria *"Commits y push solo con autorización explícita"*).

Espera mi "OK" para aplicar el fix.

PASO 2 — CORREGIR (después de mi OK)
- Aplica el fix mínimo. NO refactorices nada más, NO agregues guards defensivos para escenarios imposibles, NO cambies código no relacionado (memoria *"Modo cirujano"* + *"Soluciones completas, no parches defensivos"*).
- Prohibido tocar `supabase/migrations/`, ejecutar `supabase db push/reset` o SQL directo contra la base.
- Después del fix, actualizar el .md:
  - Estado global a ✅ CORREGIDO con fecha.
  - Bullet **Cambios aplicados:** con diff real (antes → después).
  - Si hubo desviación → bullet **Desviación del análisis:** con síntoma → causa real → fix → lección (memoria *"Documentar cada fix/ajuste en el .md del plan"*).
- `npm run build` + `npx tsc --noEmit` al final para verificar que compila y typecheckea.

PASO 3 — REPORTE
- Estado del .md a ✅ CORREGIDO o "🟡 FIX APLICADO — esperando autorización commit".
- Resumen al usuario: archivo:línea modificado, diff aplicado, build status, pasos exactos para verificar en producción que el bug ya no aparece.
