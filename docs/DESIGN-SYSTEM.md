# Design System — memories-island ("El Cofre del Tesoro")

> **⚠️ ESTADO: BORRADOR SEMILLA (DRAFT).** Este documento arranca de la dirección visual ya
> acordada en `docs/system-design/prompt-mockup-cofre-del-tesoro.md`. Los valores exactos
> (tokens finales, escalas, sombras, estados de componentes) se **cierran a partir del mockup**
> de Claude Design. Hasta entonces, tratar estos valores como punto de partida, no como verdad final.
>
> **Regla para agentes:** antes de crear o editar cualquier UI, leer este archivo. Toda la UI
> consume **tokens (CSS variables)**, nunca colores hardcodeados. Iconos solo `lucide-react`,
> cero emojis en la UI de producción.

---

## 1. Principios

- **Mobile-first.** Diseñar para ~390×844 primero, luego escalar con `sm/md/lg`.
- **Pirata + pixel art, con calidez.** Madera de barco, pergamino, mapas, oro, cofres, brújulas. Que se sienta con carácter pero **usable y tierno**, no infantil ni recargado.
- **Tematizable.** El estilo pirata es **un tema** entre varios (futuro). Todo color/tipografía/icono se expresa como token intercambiable. En el MVP solo existe el tema pirata.
- **Respira.** Escala base de **8px**. Buen espaciado, jerarquía clara. La legibilidad en móvil gana siempre sobre lo decorativo.

## 2. Tokens de color (tema pirata — provisional)

Definidos como CSS variables sobre `:root[data-theme="pirata"]`. Nombres semánticos, no "azul"/"marrón".

| Token | Valor sugerido | Uso |
|---|---|---|
| `--color-bg` | `#F3E6C4` (crema pergamino) | Fondo base |
| `--color-surface` | `#8B5E3C` (madera clara) | Cards, superficies elevadas |
| `--color-surface-deep` | `#6B4226` (madera oscura) | Barras, bordes gruesos |
| `--color-primary` | `#E6B325` (oro) | Acción principal, acentos |
| `--color-primary-strong` | `#FFD447` (oro claro) | Hover/brillo del oro |
| `--color-accent` | `#1C4B57` (azul mar / teal) | Enlaces, elementos náuticos |
| `--color-danger` | `#9B2E2E` (rojo sello de carta) | Errores, eliminar (solo host) |
| `--color-text` | `#3A2A1A` (marrón tinta) | Texto sobre pergamino |
| `--color-text-invert` | `#F3E6C4` | Texto sobre madera/teal |

> Ajustar la armonía cuando llegue el mockup. Documentar aquí cada cambio con fecha.

## 3. Tipografía

- **Display / títulos y momentos temáticos:** una pixel font (tipo *Press Start 2P* o similar). Usar con moderación — títulos, badges, el momento del cofre.
- **Cuerpo / lectura larga:** una tipografía **legible y redondeada** (sans humanista). Para recuerdos, formularios, listas.
- Prioriza legibilidad en móvil por encima de lo decorativo. Tamaño base cómodo (≥16px en cuerpo para evitar zoom en iOS).

Tokens: `--font-display`, `--font-body`, escala `--text-xs … --text-2xl` sobre base 8px (cerrar con el mockup).

## 4. Detalles visuales

- **Bordes gruesos** tipo pixel; esquinas marcadas, no muy redondeadas.
- **Íconos pixelados temáticos** (cofre, brújula, mapa, ancla, corazón) para sprites decorativos, con `image-rendering: pixelated`. **Íconos de sistema/acciones**: `lucide-react` (no pixel).
- **Texturas sutiles** de madera/pergamino en fondos, sin comprometer contraste del texto.

## 5. Componentes base (a tokenizar con el mockup)

Botón, input, card, modal, badge de estado, barra de progreso. Cada uno debe:

- Consumir tokens (`--color-*`, `--font-*`, espaciado 8px).
- Tener estados: default, hover/press, disabled, error, loading.
- Construirse sobre **shadcn/ui** (Radix headless) estilado con nuestros tokens — no pelear con el pixel art.
- Ser responsive (`sm/md/lg`).

## 6. Diferenciación de rol

Diferencia visual **sutil** entre **host** (ve acciones de eliminar y el panel de configuración) e **invitada** (sin eliminar). No dos temas distintos: mismos tokens, distinta disponibilidad de acciones.

## 7. Movimiento (Motion)

Animaciones clave del MVP: **apertura del cofre** (cofre abriéndose con luz dorada), **revelado de fragmento** de la contraseña, **transiciones entre módulos** del hub. Declarativas, respetando `prefers-reduced-motion`.

## 8. Voz y copy

Voz pirata **cálida** ("Iza las velas", "Tesoro a la vista", "Rumbo al siguiente enigma") sin perder ternura. El copy de estados (error suave en puzzles, pistas, felicitaciones) se define junto al mockup.

---

## Pendiente de cerrar con el mockup

- [ ] Valores finales de la paleta y verificación de contraste (WCAG AA).
- [ ] Familias tipográficas concretas + escala tipográfica.
- [ ] Radios, sombras y grosor de bordes exactos.
- [ ] Set de sprites pixel + set de iconos lucide usados.
- [ ] Especificación estado-por-estado de los 6 componentes base.
- [ ] Copy pirata de los estados clave.
