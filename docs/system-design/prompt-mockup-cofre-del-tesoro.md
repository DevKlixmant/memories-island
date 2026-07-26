# Prompt para generar el mockup — "El Cofre del Tesoro"

> Copia todo lo que está debajo de la línea y pégalo en la IA de mockups (Claude Design u otra). Es autocontenido.

---

## Rol y objetivo

Actúa como diseñador de producto y UI. Diseña el **mockup mobile-first** de una aplicación web íntima y romántica llamada **"El Cofre del Tesoro"**. Entrégame las pantallas clave como frames de móvil (proporción ~390×844), limpias y de alta fidelidad, con una guía de estilo coherente. La app también debe ser responsive, pero **diseña primero para móvil**.

## Qué es el producto

Un espacio digital privado y compartido para una pareja. La metáfora central: **ella es el tesoro; él es el pirata que lo custodia.** La experiencia de entrada es una **búsqueda del tesoro** con puzzles; al completarla se abre un **cofre** que da acceso a un **hub de recuerdos y proyectos comunes**. No es solo un juego: el tono es cálido, emotivo y personal, envuelto en una estética pirata juguetona.

## Dirección visual

- **Estética:** pirata + **pixel art**, con calidez emocional. Piensa madera de barco, pergamino, mapas del tesoro, oro, cofres, brújulas.
- **Paleta sugerida:** marrones madera (#6B4226, #8B5E3C), crema pergamino (#F3E6C4), oro (#E6B325 / #FFD447), azul mar profundo / teal (#1C4B57), rojo sellado de carta (#9B2E2E) como acento. Ajústala si mejora la armonía.
- **Tipografía:** una tipografía **pixel** para títulos y momentos temáticos (tipo "Press Start 2P" o similar), y una tipografía **legible y redondeada** para cuerpo/lectura larga. Prioriza siempre la legibilidad en móvil por encima de lo decorativo.
- **Detalles:** bordes gruesos tipo pixel, íconos pixelados (cofre, brújula, mapa, ancla, corazón), texturas sutiles de madera/pergamino. `image-rendering: pixelated` para los sprites.
- **Equilibrio clave:** que se sienta pirata y con carácter, pero **usable y tierno**, no infantil ni recargado. Debe respirar (buen espaciado, escala base de 8px).
- **Sistema de temas:** diseña como si el estilo pirata fuera un "tema" intercambiable (colores/íconos/tipografías tokenizables), pero **en este mockup solo entrega el tema pirata**.

## Pantallas a diseñar

**A. Onboarding — Búsqueda del tesoro (la vive solo la invitada)**
1. **Login de bienvenida:** entra con su **apodo** (usuario). Estética de cofre cerrado / mapa. Mensaje intrigante que invita a "descubrir el tesoro".
2. **Puzzle (x1 representativa, de 3):** enunciado del acertijo/pista anclado a un lugar real, campo para responder, botón de enviar. Muestra estado de "intentos ilimitados" y opción de **pista suave**. Incluye variantes de tipo de puzzle: acertijo de memoria, código a descifrar, y pista física→digital.
3. **Revelado de fragmento:** al acertar, se revela con animación **un fragmento de la contraseña** + la **pista hacia el siguiente puzzle**. Muestra el progreso (1/3, 2/3, 3/3).
4. **Apertura del cofre:** momento culminante. Animación de cofre abriéndose con luz dorada. Luego un **contenido parametrizable**: puede mostrar una **carta**, un **video** o un **mensaje** especial. Diseña el estado "carta/mensaje".

**B. Hub compartido (el tesoro)**
5. **Home del hub:** navegación a los módulos con estética de mapa/brújula. Cinco módulos: **Recuerdos, Metas, Sueños, To-dos, Recetas**. Da protagonismo a Recuerdos.
6. **Recuerdos — vista lista/grid:** tarjetas tipo "páginas de un libro" o cards con foto + título + fecha del recuerdo. Ordenadas por fecha del recuerdo.
7. **Recuerdo — detalle:** foto(s) grandes (varias por recuerdo), texto/historia, fecha, autoría (quién lo creó).
8. **Recuerdo — crear/editar:** subir varias fotos, título, texto, fecha. Botón guardar. (Recuerda: la invitada puede crear y editar, pero **no eliminar**.)
9. **Un módulo secundario (representativo), ej. Metas:** lista de ítems con estado (pendiente / en progreso / logrado) y su creación. Deja claro que Sueños, To-dos y Recetas comparten un patrón similar.

**C. Configuración del host**
10. **Panel de configuración (solo host):** UI para crear/editar los 3 puzzles (enunciado, respuesta, fragmento, pista, lugar), definir la **contraseña final libre**, y configurar el **contenido de apertura del cofre** (carta/video/mensaje).

## Estados y componentes a mostrar

- Componentes base con estilo del tema: **botón, input, card, modal, badge de estado, barra de progreso**.
- Estados: vacío (sin recuerdos aún), cargando, error suave (respuesta incorrecta en puzzle), éxito.
- Diferencia visual sutil entre **rol host** (con acciones de eliminar y config) y **rol invitada** (sin eliminar).

## Notas de interacción (para reflejar aunque el mockup sea estático)

- Animaciones deseadas: apertura del cofre, revelado de fragmentos, transiciones entre módulos. Indícalas con notas o frames de "antes/después".
- Copy con **voz pirata** cálida (ej. "Iza las velas", "Tesoro a la vista", "Rumbo al siguiente enigma"), sin perder ternura.

## Fuera de alcance (no diseñar)

- Otros temas visuales (solo pirata).
- Registro abierto de otras parejas / pantallas de plataforma vendible.
- Funcionalidad en tiempo real (realtime).

## Entregable

Frames de móvil de las 10 pantallas anteriores + una mini guía de estilo (paleta, tipografías, componentes base). Coherencia visual entre todas. Prioriza claridad, calidez y usabilidad móvil.
