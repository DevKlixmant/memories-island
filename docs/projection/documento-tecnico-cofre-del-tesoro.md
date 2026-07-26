# 🏴‍☠️ El Cofre del Tesoro — Documento Funcional, Lógica de Negocio y System Design

> Documento maestro para alimentar el arnés de ingeniería (Claude Code).
> No cubre el diseño visual del frontend: eso se define mañana a partir del mockup en Claude Design.

---

## 0. Resumen ejecutivo

Aplicación web **mobile first** y **multi-tenant** que funciona como **espacio compartido de pareja**. La entrada es una **búsqueda del tesoro pirata** (3 puzzles con pistas en lugares reales) que, al completarse, abre un **cofre digital** que da acceso a un **hub de recuerdos** que ambos miembros alimentan: fotos, historias, metas, sueños, to-dos y recetas.

Arquitectura pensada para **escalar a producto vendible** (múltiples parejas, múltiples temas visuales) desde el día 1, pero con un **MVP acotado** al caso de uso romántico real.

---

## 1. Propósito y visión

- **Propósito emocional:** crear un espacio con identidad y valor sentimental donde la pareja centraliza y revive sus recuerdos y proyectos comunes.
- **Metáfora central:** ella es el tesoro; él es el pirata que lo custodia. El "tesoro" no son las fotos: es todo lo que construyen juntos.
- **Visión de producto:** que esa experiencia sea replicable y personalizable (multi-pareja, multi-tema) para poder ofrecerse a otros más adelante.

Dos capas conviven:
1. **Capa romántica (MVP):** el regalo, terminado y pulido, para una pareja.
2. **Capa de producto (futuro):** base multi-tenant + multi-tema lista para escalar.

---

## 2. Documento funcional

### 2.1. Actores

| Actor | Descripción | Permisos |
|---|---|---|
| **Host** (tú) | Crea y configura el espacio: puzzles, apertura del cofre, tema. Entra directo (no resuelve la búsqueda). | Control total: crear, editar, **eliminar**. |
| **Invitada** (ella) | En su primer acceso pasa por la búsqueda del tesoro como onboarding. Luego co-crea contenido. | Crear y **editar**, pero **no eliminar**. |
| **(Futuro) Admin de plataforma** | Rol para la versión vendible; fuera del MVP. | — |

### 2.2. Experiencia de entrada — Búsqueda del tesoro

Flujo:

1. Ella entra con **su apodo** (usuario) — no recibe la contraseña, la debe **construir**.
2. La contraseña se arma con **3 fragmentos**, uno por cada puzzle resuelto.
3. Cada puzzle está anclado a un **lugar real y especial** de la pareja.
4. Al resolver un puzzle:
   - Se revela un **fragmento de la clave** con una animación.
   - Se muestra la **pista hacia el siguiente** puzzle.
5. Con los 3 fragmentos → se **abre el cofre** (animación) → entra al hub.

> **Solo la invitada resuelve la búsqueda.** El host la configura y entra directo al hub.

**Apertura del cofre (parametrizable por el host):** tras la animación, el host puede configurar qué se muestra — una **carta**, un **video** o un **mensaje** especial — antes de dar paso al hub.

Tipos de puzzle (variedad intencional):
- **Acertijo / pregunta de memoria** (ej. "¿Dónde fue nuestra primera cita?").
- **Código a descifrar** (cifrado sencillo, coordenadas, símbolos pirata).
- **Pista física → digital** (algo que ella encuentra en el lugar real e ingresa en el sitio).

Reglas de UX del onboarding:
- **Intentos ilimitados.**
- Tras varios fallos, se ofrece una **pista suave** para que nunca se frustre.
- El progreso **persiste** (si recarga, no pierde el avance).

### 2.3. Hub compartido (el tesoro)

Ambos co-crean contenido, con permisos asimétricos (ver 2.1 y 3.3). Cada entrada guarda quién la creó y cuándo.

Módulos:
- **📸 Recuerdos** — fotos + texto, tipo diario / páginas de libro.
- **🎯 Metas** — objetivos de la relación, con estado (pendiente / en progreso / logrado).
- **🌙 Sueños** — aspiraciones a largo plazo, más libres que las metas.
- **✅ To-dos** — bucket list de cosas por hacer juntos.
- **🍳 Recetas** — platos que quieren cocinar o ya cocinaron.

### 2.4. Flujos de usuario clave

- **Primer acceso (ella):** login con apodo → búsqueda del tesoro → cofre → hub.
- **Acceso recurrente:** login normal → directo al hub (no repite puzzles).
- **Crear recuerdo:** hub → Recuerdos → nuevo → subir foto(s) + texto + fecha → guardar → aparece en la grid (y le aparece al otro en tiempo real).
- **Gestionar meta/sueño/to-do/receta:** CRUD dentro de cada módulo, filtrado por espacio.

---

## 3. Lógica de negocio

### 3.1. Espacio de pareja (tenant)

- La unidad de aislamiento es el **`couple`** (espacio de pareja).
- Un `couple` tiene **exactamente 2 miembros** en el MVP.
- **Todo contenido pertenece a un `couple`.** Nadie puede ver ni tocar el contenido de otro espacio.
- El `couple` define el **tema visual activo**.

### 3.2. Reglas de puzzles

- Los puzzles son **por espacio** y los configura el **host** desde una **UI de configuración** (no seed a mano).
- Orden **secuencial**: no se avanza al puzzle N+1 sin resolver el N.
- Cada puzzle aporta **1 fragmento** de la contraseña final.
- El progreso se registra por usuario+espacio y es **idempotente** (resolver dos veces no duplica fragmentos).
- La contraseña final = **concatenación ordenada** de los 3 fragmentos. Su forma es **libre**: el host la define al configurar (palabra, frase, código, etc.).

### 3.3. Reglas de contenido (recuerdos, metas, etc.)

- **Permisos asimétricos por rol:**
  - **Host:** crear, editar y **eliminar** cualquier contenido del espacio.
  - **Invitada:** crear y editar, pero **no eliminar**.
- Se conserva **`created_by`** para mostrar autoría.
- Las fotos se asocian a un recuerdo; un recuerdo puede tener **varias fotos** (sin límite de cantidad).

### 3.4. Sistema de temas

- El tema es un **atributo del espacio**, cambiable en runtime.
- La lógica de negocio es **agnóstica al tema**: solo consume tokens/config.
- MVP: **solo tema pirata implementado**, arquitectura lista para más.

---

## 4. System Design / Arquitectura

### 4.1. Vista general

```
[ Cliente Next.js (React, mobile first) ]
        │  TanStack Query (cache + optimistic) · Realtime (websockets)
        ▼
[ Supabase ]
   ├─ Auth (usuarios, sesiones)
   ├─ Postgres (datos, RLS por couple_id)
   ├─ Storage (fotos, S3 bajo el capó)
   └─ Realtime (cambios de Postgres → UI)
        │
        ▼
[ Vercel (hosting Next.js) + Supabase gestionado ]
```

### 4.2. Stack tecnológico y justificación

| Capa | Tecnología | Por qué |
|---|---|---|
| Framework | **Next.js (App Router) + React + TypeScript** | Estructura, server actions, optimización de imágenes (clave con fotos). SSR no es crítico (app privada). |
| Estilos | **Tailwind CSS + CSS variables** | Multi-tema en runtime sin recompilar (tokens como custom properties). |
| Componentes | **shadcn/ui (Radix headless)** | Componentes que tú posees y estilas con tus tokens; no pelean con el pixel art. |
| Backend/DB | **Supabase (Postgres)** | Modelo relacional limpio + **RLS** para multi-tenancy garantizado por la DB. |
| Aislamiento | **Row Level Security (pool model)** | Una DB, un esquema, aislamiento por fila. Sin fugas por olvido de filtro en código. |
| Estado servidor | **TanStack Query** | Cache, refetch en background, **updates optimistas** (sensación de "vivo"). |
| Estado UI | **Zustand** | Estado ligero: tema activo, progreso de puzzles en cliente. |
| Realtime | **Supabase Realtime** | Si ella agrega un recuerdo, tú lo ves aparecer. |
| Animaciones | **Motion (ex Framer Motion)** | Apertura del cofre, revelado de fragmentos, transiciones. |
| Storage | **Supabase Storage** | Fotos fuera de la DB; en DB solo URL + metadatos. |
| Deploy | **Vercel + Supabase** | Rápido de operar, escala sin fricción. |

> Alternativa más liviana si se prefiere: **Vite + React** (sacrificando optimización de imágenes y server actions de Next).

### 4.3. Multi-tenancy (detalle)

- Patrón **pool model**: una sola base, aislamiento por `couple_id` vía **RLS policies**.
- Cada tabla con datos de pareja lleva `couple_id` y una política del tipo: *"la fila es visible/escribible solo si `couple_id` = el couple del usuario autenticado"*.
- El aislamiento **no depende del código de aplicación** → menos superficie de error.
- No usar bases separadas por tenant (sobre-ingeniería para esta escala).

### 4.4. Modelo de datos (borrador cerrado)

```
users            (id, email, apodo, couple_id, role, created_at)
couples          (id, nombre, tema_activo, created_at)

puzzles          (id, couple_id, orden, tipo, enunciado, respuesta,
                  fragmento_clave, pista_siguiente, ubicacion_real)
puzzle_progress  (id, couple_id, user_id, puzzle_id, resuelto,
                  resuelto_at)          -- persistencia del avance

memories         (id, couple_id, created_by, titulo, contenido, fecha, created_at)
memory_fotos     (id, memory_id, url_storage, orden)

chest_reveal     (id, couple_id, tipo, contenido)  -- carta | video | mensaje

goals            (id, couple_id, created_by, titulo, descripcion, estado, fecha_target)
dreams           (id, couple_id, created_by, titulo, descripcion)
todos            (id, couple_id, created_by, titulo, descripcion, estado)
recipes          (id, couple_id, created_by, nombre, ingredientes, pasos)
```

> `users.role` = `host` | `invitada`. La distinción de permisos (eliminar solo host) se aplica en las **RLS policies**, no solo en la UI.

Todas las tablas con `couple_id` → **RLS policy** que filtra por el espacio del usuario.

### 4.5. Decisiones cerradas

1. **Esquema de datos:** ✅ Como el borrador de arriba, con RLS por `couple_id` y `role` (host/invitada).
2. **Almacenamiento de fotos:** ✅ Supabase Storage. En DB solo URL + metadatos. Se **comprimen al subir**, **sin límite de cantidad** por recuerdo. Sin versionamiento en MVP.
3. **Autenticación y roles:** ✅ Supabase Auth. El **host** crea el espacio, configura puzzles/cofre y entra directo. La **invitada** tiene un **primer login especial** (dispara la búsqueda del tesoro) y al abrir el cofre queda logueada normal.
4. **Progreso de puzzles:** ✅ Persistente en DB (`puzzle_progress`), no solo en cliente.
5. **Configuración de puzzles:** ✅ Vía **UI de configuración** del host (no seed a mano).
6. **Contraseña final:** ✅ Forma **libre**, definida por el host al configurar.
7. **Apertura del cofre:** ✅ **Parametrizable**: animación + contenido a elección (carta / video / mensaje).
8. **Permisos de contenido:** ✅ Host = CRUD completo; invitada = crear + editar, **sin eliminar**.
9. **Orden de recuerdos:** ✅ Por **fecha del recuerdo**.
10. **Realtime:** ✅ **Fuera del MVP** (no es prioridad en v1).

---

## 5. Alcance del MVP (v1)

**Entra:**
- Búsqueda del tesoro: 3 puzzles + apertura del cofre parametrizable + persistencia de progreso.
- **UI de configuración** del host (puzzles, contraseña, contenido del cofre).
- Tema pirata completo (único tema del MVP).
- **Hub completo:** Recuerdos + Metas + Sueños + To-dos + Recetas.
- Auth + espacio de pareja + roles (host/invitada) + RLS.
- Compresión de fotos al subir.
- Mobile first + responsive.

**Preparado pero NO construido:**
- Temas adicionales (arquitectura lista, sin implementar).
- Registro abierto de otras parejas (modo vendible).
- **Reactividad en tiempo real** (realtime) → diferido a post-MVP.

> ⚠️ **Nota de alcance:** al incluir el hub completo, la v1 es más grande de lo que sugerí inicialmente. Es viable, pero si el objetivo es entregarle el regalo pronto, considera priorizar Recuerdos + cofre y dejar los otros módulos para un fast-follow.

---

## 6. Skills sugeridas para Claude Code (según el stack)

> En Claude Code, un *skill* es una carpeta con un `SKILL.md` que encapsula buenas prácticas y convenciones. Crear estos skills antes de codear hace que el arnés de ingeniería genere código consistente con nuestras decisiones. Sugerencia priorizada:

| Skill | Qué debe encapsular | Prioridad |
|---|---|---|
| **supabase-rls** | Patrón pool-model, cómo escribir policies por `couple_id`, helper para obtener el couple del usuario autenticado, checklist anti-fugas. | 🔴 Alta |
| **supabase-schema-migrations** | Convención de migraciones, naming, cómo versionar el esquema, seed de datos de prueba. | 🔴 Alta |
| **nextjs-app-router** | Estructura de carpetas, server components vs client, server actions, data fetching, manejo de sesión. | 🔴 Alta |
| **tailwind-theming** | Sistema de design tokens como CSS variables, cómo definir un tema, switch en runtime vía `data-theme`. | 🔴 Alta |
| **tanstack-query-patterns** | Convención de query keys, mutaciones con **updates optimistas**, integración con Supabase Realtime. | 🟡 Media |
| **shadcn-components** | Cómo agregar y customizar componentes shadcn para que consuman los tokens del tema. | 🟡 Media |
| **supabase-storage** | Subida de fotos, signed URLs, validación de tipo/tamaño, asociación a `memories`. | 🟡 Media |
| **motion-animations** | Patrones declarativos para apertura del cofre, revelado de fragmentos y transiciones entre módulos. | 🟢 Baja |

---

## 7. Vacíos de concepto — resueltos ✅

Ronda de refinamiento completada. Estado de cada vacío:

| # | Pregunta | Resolución |
|---|---|---|
| 1 | ¿Cómo se cargan los puzzles? | **UI de configuración** del host. |
| 2 | ¿Formato de la contraseña? | **Libre**, la define el host al configurar. |
| 3 | ¿Qué pasa al abrir el cofre? | **Parametrizable**: animación + carta / video / mensaje. |
| 4 | ¿Cómo se crea el `couple`? | El **host** monta el espacio y vincula a la invitada. |
| 5 | ¿Quién pasa por los puzzles? | **Solo la invitada**; el host entra directo. |
| 6 | ¿Fotos? | **Comprimir al subir, sin límite de cantidad.** |
| 7 | ¿Orden de recuerdos? | Por **fecha del recuerdo**. |
| 8 | ¿Permisos de contenido? | Host CRUD completo; invitada crear + editar, **sin eliminar**. |
| 9 | ¿Realtime? | **Fuera del MVP.** |
| 10 | ¿Alcance de módulos? | **Hub completo** en v1 (con la nota de alcance de la sección 5). |

### Pendientes menores para el arranque

Cosas de detalle que se pueden cerrar ya en la implementación, no bloqueantes:
- Formato/peso objetivo de compresión de imágenes (ej. WebP, máx. ~1600px lado largo).
- ¿La "ubicación real" del puzzle se muestra como texto libre o se ancla a un mapa? (relevante si más adelante quieres el *mapa del tesoro*).
- Copy pirata de los estados (errores, pistas, felicitaciones) — se define junto al mockup.

---

## 8. Siguientes pasos

1. ✅ Vacíos de concepto resueltos (sección 7).
2. Mañana: **mockup en Claude Design** a partir de este documento.
3. Cruzar mockup + este documento → **prompt final blindado para Claude Code**.
4. Crear los skills de la sección 6 antes de generar código.
5. Construir el MVP.

---

*Rumbo trazado, capitán. El system behind está en firme; mañana le ponemos la cara. 🧭*
