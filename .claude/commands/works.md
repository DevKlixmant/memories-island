$ARGUMENTS

Sincroniza la bitácora "Works" en Notion con el trabajo del día actual.

## IDs fijos del workspace ()

- **Página raíz Works:** ``
- **Database Pendientes:** ``
- **Data source Pendientes:** ``

## Schema de Pendientes

Columnas: `Pendiente` (TITLE), `Estado` (SELECT: 🔴 Pendiente / 🟡 En progreso / ✅ Completado / ⏸ Pausado / ❌ Descartado), `Prioridad` (SELECT: 🔴 Alta / 🟡 Media / 🟢 Baja), `Área` (MULTI_SELECT: ), `Rama` (TEXT), `Fecha origen` (DATE), `Fecha completado` (DATE), `Plan` (URL).

## PASO 1 — Reconocimiento

- Fecha de hoy (`YYYY-MM-DD`).
- `git rev-parse --abbrev-ref HEAD` → rama actual.
- `git log --since=midnight --pretty=format:"%h %s" --no-merges` → commits del día.
- `git status --short` → working tree.
- Lee la memoria reciente: `project_estado_*` en `C:\Users\PC\.claude\projects\C--Users-PC-OneDrive-Documentos-Mini-Apps-memories-island\memory\`.
- Lee planes vivos: `docs/docs/work/<hoy>/Desarrollo/PLAN-*.md` si existen.

## PASO 2 — Página del día (bitácora)

- Buscar página hija de Works con título `YYYY-MM-DD`.
- Si NO existe → `notion-create-pages` con parent = Works (id arriba).
- Estructura del contenido:

```
# YYYY-MM-DD — Bitácora del día

**Rama activa:** <rama>
**Commits del día:** <N>

---

## Rama: <nombre-rama>

### Sesión <N> — <título>
**Commit:** `<hash> <mensaje>`
**Archivos tocados:** <lista>
**Qué se hizo:** ...
**Por qué:** ...
**Estado:** ✅ pusheado / ⏸ local / 🟡 en progreso

---

(repetir ## Rama: por cada rama tocada hoy)

---

## Pendientes (vivo)

Los pendientes ya no son texto plano. Viven en la **base de datos `Pendientes`** bajo Works.

(linked view de Pendientes activos se agrega como bloque al crear la página por primera vez)

---

## Estado git al cerrar

- Branch: <rama>, sync con origin: <sí/no>
- Untracked: ...
- Working tree: limpio / con cambios
```

## PASO 3 — Sincronizar DB Pendientes

### Crear filas nuevas
Para cada pendiente nuevo identificado hoy (de planes vivos, conversación, memoria):
- `notion-create-pages` con `parent = data_source_id` de la DB.
- Propiedades obligatorias: `Pendiente` (título), `Estado` (default `🔴 Pendiente`), `Prioridad`, `Área`, `Rama`, `date:Fecha origen:start` (= hoy).
- Propiedades opcionales: `Plan` (URL si hay), descripción extendida en el contenido de la página.

### Cerrar filas existentes
Para pendientes que se completaron hoy (commit los cierra, mensaje del usuario los cierra, etc.):
- `notion-search` o `notion-fetch` para encontrar la fila por título o ID.
- `notion-update-page` con `update_properties`:
  - `Estado` = `✅ Completado` (o `❌ Descartado` si se decide no hacer).
  - `date:Fecha completado:start` = hoy.

### Detectar duplicados antes de crear
Antes de crear un pendiente nuevo, buscar en la DB si ya existe uno con título similar. Si existe → **NO duplicar**, actualizar el existente.

## PASO 4 — Linked view en página del día

Solo si la página del día se crea nueva: agregar bloque de vista enlazada a Pendientes con `notion-create-view`:
- `parent_page_id` = id de la página del día
- `data_source_id` = id de Pendientes
- `type` = `table`
- `name` = `🔥 Pendientes activos`
- `configure`:
  ```
  FILTER "Estado" != "✅ Completado" AND "Estado" != "❌ Descartado"
  SORT BY "Prioridad" ASC, "Fecha origen" ASC
  SHOW "Pendiente", "Estado", "Prioridad", "Área", "Rama", "Fecha origen"
  ```

## PASO 5 — Reporte final

Al usuario:
- URL de la página del día.
- Resumen: rama(s), N sesiones documentadas, **N pendientes nuevos creados, N cerrados, N en curso**.
- Estado git actual.

## Reglas

- Una **sección `## Rama:` por rama** trabajada hoy.
- Cada sesión = un commit (o un bloque coherente sin commit).
- NO inventar pendientes. Si no hay info → no crear filas falsas.
- Marca commits sin push como `⏸ local` en la bitácora.
- NO duplicar pendientes en la DB. Buscar antes de crear.
- NO borrar contenido escrito manualmente por el usuario en la página del día.

## Args opcionales (`$ARGUMENTS`)

- `--dry-run` → mostrar lo que se subiría sin tocar Notion.
- `--fecha YYYY-MM-DD` → operar sobre otra fecha (no la actual).
- `--solo-pendientes` → solo sincronizar la DB, no tocar la página del día.
- `--cerrar "<título o id>"` → marcar un pendiente como completado.
