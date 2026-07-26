# Metodología de trabajo agéntico — memories-island

> Este bloque es la **metodología portable** del arnés klix-agent-harness. Define *cómo* se
> trabaja (planeación → implementación → QA → cierre). El stack técnico, la estructura de
> carpetas y los roles del proyecto van en el resto del `CLAUDE.md` de cada repo, no aquí.

## Modo de trabajo: "Modo cirujano"

Los cambios deben ser mínimos y precisos. Reglas obligatorias:

- Realiza **SOLO** los cambios solicitados. Nada más.
- No refactorices, renombres ni reorganices código que no se pidió tocar.
- No agregues comentarios ni tipos que no se pidieron.
- No modifiques UI cuando se pide lógica (ni viceversa).
- No elimines lógica existente aunque parezca redundante.
- No introduzcas dependencias nuevas sin aprobación previa.
- Si un cambio puede romper algo, adviértelo **ANTES** de hacerlo.
- Cero código basura: sin `console.log` de prueba, sin `TODO`, sin código comentado abandonado.
- Código limpio: sin anidaciones innecesarias, sin lógica duplicada, sin spaghetti.
- Mantén los nombres de variables, funciones, componentes y rutas existentes.

### Comandos y archivos protegidos

La política concreta de bloqueo/confirmación la aplica de forma determinista el hook
`.claude/hooks/block-prohibited.js` según `.claude/harness.config.json`. En este proyecto:

- ❌ **NO** editar archivos protegidos: todo lo que esté bajo `supabase/migrations/` y cualquier `migration*.sql` en la raíz. Los cambios de schema y las RLS policies salen como **SQL** (up + down) que el usuario aplica a mano.
- ❌ **NO** ejecutar comandos bloqueados: `supabase db push/reset/dump` y `supabase migration ...`. El usuario los corre a mano.
- ⚠️ `git commit` / `git push` piden **confirmación explícita** en cada turno.

---

## Reglas globales de trabajo

> 🎨 **SISTEMA DE DISEÑO — LEER ANTES DE TOCAR UI.** Toda la UI sigue el sistema documentado en `docs/DESIGN-SYSTEM.md`. Cualquier agente o persona que cree o edite UI debe leerlo primero.

### 1. Icon set único · cero emojis en UI

En cualquier componente de la UI de producción, los iconos vienen de **un solo set** (`lucide-react` por defecto). Cero emojis Unicode (💰 📍 ⚠ ✅ ❌ 📦 ⏳ 🟢 …), cero otros sets.

- **Permitido fuera de la UI:** previews HTML standalone, `console.log`, comentarios, commits, `.md`.
- **Reemplazos canónicos:** `💰`→`Wallet`/`DollarSign`, `📍`→`MapPin`, `⚠`→`AlertTriangle`, `✅`→`Check`/`CheckCircle`, `❌`→`X`/`XCircle`, `📦`→`Package`, `⏳`→`Hourglass`.
- **Antes de cerrar un componente:** grep de emojis y reemplazar. Si un emoji es decorativo sin significado, eliminarlo.

### 2. Auto-update del .md tras cada cambio

Cada fix, refinamiento o sub-fase implementado DEBE quedar reflejado **automáticamente** en el `.md` del plan correspondiente (el usuario NO debe pedirlo):

- Fix de bug → agregar al `§9 Changelog` con fecha + descripción concisa.
- Refinamiento → sub-item en `§4.X` o nueva mini-fase.
- Sub-fase nueva → crear con template completo.
- CA cumplido → marcar `[x]` **solo si el usuario aprueba** (regla 5).

### 3. Estructura obligatoria de planes FASE-X

Los planes siguen el formato canónico (detalle en `docs/GUIA-ESTRUCTURA-MD-PLANES.md`). Esqueleto en este orden:

1. **Header** — Fecha · Estado · Plan padre · Dependencias previas.
2. **§0 Problema que resuelve** — narrativo + tabla de modos cuando aplica.
3. **§1 Decisiones tomadas** — tabla `| # | Tema | Decisión |`.
4. **§2 Archivos a tocar** — tabla modificados + lista "Sin cambios".
5. **§3 UX** — subsecciones por flujo, banners, botones, textos.
6. **§4 Backend** — validaciones, transacción paso a paso, payload/respuesta.
7. **§5 Frontend** — estado derivado, formValid, payload, UI condicional.
8. **§6 QA** — criterios numerados `CA-Fx-N` con checkbox `[ ]`.
9. **§7 Rollback** — pasos concretos.
10. **§8 Plan de trabajo** — lista numerada (aprobación → backend → frontend → QA → changelog).
11. **§9 Changelog** — `YYYY-MM-DD → evento → detalle`.

**Prohibido:** secciones tipo "Qué cambió de V2 a V3", "Decisiones cerradas para auditoría", fases con cuerpo "sin cambios desde V2", estimación de tiempo como sección, mezclar análisis con plan.

### 4. Preview HTML por fase

Toda fase nueva incluye **5 entregables** antes de implementar:

1. **Plan `.md`** — template estándar §0–§9.
2. **Preview HTML interactiva** — mockup visual completo (Tailwind + icon set via CDN), no skeleton.
3. **Schema diff** — diff exacto (si aplica).
4. **SQL de migración** — DDL listo para que el usuario lo corra a mano, con rollback.
5. **APIs REST** — endpoints con shape de request/response.

El preview NO es opcional. Si la fase es puramente backend, un preview tipo diagrama con flujo de datos / shape de payloads / ER del schema.

### 5. QA explícito antes de ✅ COMPLETADA

Una fase **solo** se marca ✅ APROBADA si el usuario lo indica explícitamente tras su propio QA. Aunque el build pase y los CAs se verifiquen: mientras el usuario no confirme, la fase queda ✔ PASS (código terminado) / 🟡 EN IMPLEMENTACIÓN / ⏳ PENDIENTE DE QA.

- Al terminar implementación → marcar ✔ PASS y pasar la pelota: "te queda pendiente probar X, Y, Z y darme luz verde".
- Cambiar a ✅ APROBADA **solo** cuando el usuario diga "apruebo" / "QA OK" / "listo OK" / equivalente.

### 6. `say` al cerrar cada fase/tarea

Al terminar cualquier fase o tarea concreta, ejecutar al final del turno:

```bash
say "Ya terminé la fase X de Y"
```

- **PRE-AUTORIZADO:** no pedir permiso. Ejecutar directo vía Bash.
- **En castellano natural**, breve (1 frase, < 10 palabras).
- Ejecutar el `say` **ANTES** del mensaje final de texto (para que el audio salga mientras el usuario lee).
- **No aplicar** a respuestas conversacionales/exploraciones — solo a tareas con entregable concreto.
- Si `say` falla por sandbox: reintentar en el siguiente cierre sin volver a preguntar.

---

# Proyecto — memories-island ("El Cofre del Tesoro")

> Contexto de negocio, stack y convenciones específicas de este repo. La metodología de arriba
> es portable; esta sección es lo propio del proyecto. Fuente maestra: `docs/projection/documento-tecnico-cofre-del-tesoro.md`.

## Qué es

App web **mobile-first** y **multi-tenant** que funciona como **espacio compartido de pareja**. La entrada es una **búsqueda del tesoro pirata** (3 puzzles con pistas en lugares reales) que, al completarse, abre un **cofre digital** que da acceso a un **hub de recuerdos** que ambos alimentan: fotos, historias, metas, sueños, to-dos y recetas. Metáfora: ella es el tesoro; él es el pirata que lo custodia.

Dos capas conviven: la **romántica (MVP)** — el regalo pulido para una pareja — y la de **producto (futuro)** — base multi-pareja + multi-tema lista para escalar. Diseñar siempre pensando en la segunda, pero sin construir de más.

## Actores y roles

| Rol | Entrada | Permisos |
|---|---|---|
| **Host** (él) | Entra directo (no resuelve la búsqueda). Configura puzzles, cofre y tema. | CRUD completo, incluye **eliminar**. |
| **Invitada** (ella) | Primer login especial → dispara la búsqueda del tesoro. Luego login normal. | Crear y **editar**, **sin eliminar**. |

La asimetría de permisos (eliminar solo host) se aplica en las **RLS policies**, no solo en la UI.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | **Next.js (App Router) + React + TypeScript** |
| Estilos | **Tailwind CSS + CSS variables** (multi-tema en runtime vía tokens) |
| Componentes | **shadcn/ui** (Radix headless), iconos **lucide-react** |
| Backend/DB | **Supabase** — Postgres + Auth + Storage + Realtime |
| Multi-tenancy | **Row Level Security (pool model)**, aislamiento por `couple_id` |
| Estado servidor | **TanStack Query** (cache + updates optimistas) |
| Estado UI | **Zustand** (tema activo, progreso de puzzles en cliente) |
| Animaciones | **Motion** (apertura del cofre, revelado de fragmentos) |
| Deploy | **Vercel + Supabase gestionado** |

> **Sin Prisma.** El schema y las migraciones son **SQL de Postgres** bajo `supabase/migrations/`. El acceso a datos es vía el cliente de Supabase (server components / route handlers / server actions).

## Aislamiento multi-tenant (regla dura)

- La unidad de aislamiento es el **`couple`** (espacio de pareja, exactamente 2 miembros en el MVP).
- **Toda** tabla con datos de pareja lleva `couple_id` **y** una RLS policy: la fila es visible/escribible solo si `couple_id` = el couple del usuario autenticado.
- El aislamiento **no depende del código de aplicación**. Antes de cerrar cualquier tabla nueva: confirmar que tiene `couple_id` + policy. Sin excepción.
- No usar bases separadas por tenant (sobre-ingeniería para esta escala).

## Modelo de datos (borrador cerrado)

`users` · `couples` · `puzzles` · `puzzle_progress` · `memories` · `memory_fotos` · `chest_reveal` · `goals` · `dreams` · `todos` · `recipes`. Detalle de columnas en el §4.4 del documento técnico. `users.role` = `host` | `invitada`. Todas las tablas con `couple_id` → RLS por espacio.

## Sistema de temas

- El tema es un **atributo del espacio** (`couples.tema_activo`), cambiable en runtime.
- La lógica de negocio es **agnóstica al tema**: solo consume tokens/config (CSS variables, switch vía `data-theme`).
- MVP: **solo tema pirata implementado**, arquitectura lista para más. Ver `docs/DESIGN-SYSTEM.md`.

## Convenciones de código

- **TypeScript estricto.** Verificación de cada fase: `npm run build` + `npx tsc --noEmit`.
- **UI mobile-first**: diseñar para ~390px y escalar con `sm/md/lg`. Todo componente Tailwind debe ser responsive.
- **Cero colores hardcodeados en UI**: consumir siempre los tokens/CSS variables del tema (ver design system).
- **Iconos solo `lucide-react`**, cero emojis en la UI de producción (regla 1 de la metodología).
- **Fotos**: se comprimen al subir (objetivo WebP, ~1600px lado largo), sin límite por recuerdo; en DB solo URL + metadatos, el binario va a Supabase Storage.
- **Realtime**: fuera del MVP. No introducir suscripciones Realtime en v1 salvo que se pida.

## Estructura de planeación

- Los planes, análisis, fixes y mejoras viven bajo **`docs/work/[FECHA]/{Desarrollo,Analisis,Correcciones,Mejoras}/`**.
- Formato canónico §0–§9 y criterios `CA-Fx-N`: ver `docs/GUIA-ESTRUCTURA-MD-PLANES.md`.
- Comandos del arnés: `/crea` (feature), `/mejora` (UI/refactor acotado), `/fix` (bug), `/analisis` (documentar sin tocar código), `/aldia` (plan vs código).

## Alcance del MVP (v1)

**Entra:** búsqueda del tesoro (3 puzzles + apertura del cofre parametrizable + persistencia de progreso), UI de configuración del host, tema pirata completo, hub completo (Recuerdos + Metas + Sueños + To-dos + Recetas), Auth + espacio de pareja + roles + RLS, compresión de fotos, mobile-first.
**Preparado pero NO construido:** temas adicionales, registro abierto de otras parejas, realtime.

## Skills a construir antes de codear (según el stack)

Prioridad alta: `supabase-rls`, `supabase-schema-migrations`, `nextjs-app-router`, `tailwind-theming`. Media: `tanstack-query-patterns`, `shadcn-components`, `supabase-storage`. Baja: `motion-animations`. Detalle en el §6 del documento técnico.
