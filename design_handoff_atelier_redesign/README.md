# Handoff: Rediseño "Atelier" — AI Spec Builder

## Overview
Rediseño visual completo de AI Spec Builder. Reemplaza el estilo actual (degradados índigo/violeta, glassmorphism, blobs difuminados, texto con gradiente) por una dirección **suave y premium**: neutros cálidos crema/piedra con un **único acento arcilla** sólido, tipografía editorial y soporte para **modo claro y oscuro**. No cambia funcionalidad ni arquitectura — solo la capa visual.

## About the Design Files
Los archivos de este paquete son **referencias de diseño hechas en HTML** (un prototipo que muestra el look e interacciones deseados), **no código de producción para copiar tal cual**. La tarea es **recrear este diseño dentro del codebase existente** (Next.js 16 + React + Tailwind CSS), usando sus patrones actuales (App Router, componentes en `components/`, i18n con `useI18n`, etc.). No introduzcas HTML suelto ni librerías nuevas de UI.

Archivos incluidos:
- `AI Spec Builder — Rediseño.dc.html` + `support.js` — mockup navegable. Ábrelo en un navegador (doble clic). Tiene una barra inferior para saltar entre pantallas y un conmutador **claro/oscuro**. **Importante:** es un prototipo monolítico de referencia; ignora el atributo `data-theme`/`x-dc` y la barra inferior (son del prototipo, no del producto).
- `design-tokens.md` — todos los tokens de color claro/oscuro, tipografía y el mapeo a Tailwind.

## Fidelity
**Alta fidelidad (hi-fi).** Colores, tipografía, espaciado y estados son finales. Recrea la UI fielmente con las clases/utilidades de Tailwind del proyecto. Los valores exactos están abajo y en `design-tokens.md`.

---

## Design Tokens
Fuente de verdad: `design-tokens.md`. Resumen:

### Color — modo claro (`:root`) / oscuro (`.dark` o `[data-theme="dark"]`)
| Token | Claro | Oscuro | Rol |
| --- | --- | --- | --- |
| bg | `#FAF6EF` | `#1F1B16` | Fondo de página |
| surface | `#FFFFFF` | `#2A241E` | Tarjetas, inputs, nav |
| surface-2 | `#F6EFE3` | `#241F19` | Sidebar historial, barras placeholder |
| surface-3 | `#FBF7F0` | `#2E2820` | Tarjetas de flujo |
| ink | `#2B2620` | `#F2EADD` | Texto principal |
| ink-2 | `#6B6253` | `#B7AB97` | Texto secundario |
| ink-3 | `#A89B83` | `#867A68` | Texto tenue / mono |
| border | `#ECE3D3` | `#3A322A` | Hairline |
| border-2 | `#E1D6C3` | `#483F34` | Borde de inputs/pills |
| accent | `#B0542E` | `#DB8E5F` | CTA primario, índices, marcadores |
| accent-2 | `#98461F` | `#E7A074` | Hover del acento |
| accent-ink | `#FAF6EF` | `#211A13` | Texto sobre el acento |
| accent-soft | `#F4E7DC` | `#33271E` | Fondo de chips/badges/sección Visión |
| accent-border | `#EAD3C2` | `#4A3A2C` | Borde de chips |
| ink-btn / ink-btn-ink | `#2B2620` / `#FAF6EF` | `#F2EADD` / `#211A13` | Botón sólido neutro (se invierte) |
| good / good-soft | `#4F7A52` / `#E9F0E6` | `#8FB286` / `#272E22` | "Incluido" / "flujo feliz" |
| bad / bad-soft | `#B0432E` / `#F6E5E0` | `#D98A6E` / `#33231C` | "Fuera de alcance" / "error" |

Regla: **un solo acento** (arcilla). Nada de degradados ni de un color por sección. La jerarquía la dan tipografía, neutros y espacio.

### Tipografía (Google Fonts — añadir a `app/layout.tsx` con `next/font/google`)
- **Newsreader** (serif, con itálica) → titulares, números decorativos, palabra-acento del H1, texto de la sección Visión.
- **Hanken Grotesk** → todo el cuerpo, botones, labels. (Sustituye a Geist/Inter.)
- **JetBrains Mono** → eyebrows, índices `01`–`06`, timestamps, contador de caracteres, chips `.md`/`.pdf`.

Escala usada: H1 landing 56px / line-height 1.04 / letter-spacing −.015em; H1 auth y generador 38–40px; títulos de sección 11px mono uppercase letter-spacing .12em; cuerpo 15–18px line-height 1.5–1.6.

### Radios y sombras
- Radios: tarjetas 14–18px · inputs/botones 10–12px · pills/badges 999px · chips de paso 6px.
- `shadow-sm: 0 1px 2px rgba(43,38,32,.06)` · `shadow-md: 0 1px 3px rgba(43,38,32,.08), 0 10px 30px rgba(43,38,32,.06)` · `shadow-lg: 0 24px 60px rgba(43,38,32,.12)`. En oscuro las sombras suben a `rgba(0,0,0,.3–.45)`.

---

## Screens / Views

### 1. Landing — `app/_locale/page.tsx`
- **Propósito:** captar y llevar a registro/login.
- **Layout:** nav superior (`max-width:1280px`, padding 22px 48px, borde inferior `--border`). Hero a **dos columnas** (`grid 1fr 1fr`, gap 60px, padding 72px 48px): izquierda copy, derecha tarjeta-preview de la spec. Debajo, fila de **3 tarjetas** de beneficios (`grid 3×1fr`, gap 20px).
- **Nav:** wordmark (cuadro `--ink` 30px radio 8px con "S" serif itálica + "Spec Builder" 17px/600) · pill idioma ES/EN · botón redondo de tema (☾/☀, 34px) · "Iniciar sesión" (texto) · "Crear cuenta" (botón `--ink-btn`).
- **Hero izquierda:** eyebrow mono "IMPULSADO POR CLAUDE" en pill `--accent-soft`. H1 serif 56px con *especificación* en itálica `--accent`. Subtítulo `--ink-2` 18px (max 440px). CTAs: "Crear cuenta gratis" (botón `--accent` con sombra arcilla) + "Iniciar sesión" (outline `--border-2`). Línea mono `--ink-3`: "Sin tarjeta · Specs ilimitadas · Exporta a .md y .pdf".
- **Hero derecha (preview):** tarjeta `--surface`, header con punto + "Especificación técnica" + chip ".md"; filas VISIÓN/USUARIOS/FUNCIONALIDADES con índice mono `--accent` y barras `--surface-2`.
- **Beneficios:** cada tarjeta = número serif itálica `--accent` + título 17px/600 + descripción 14px `--ink-2`. Copys: "Listo en minutos / Estructura lista para devs / Historial privado".

### 2. Iniciar sesión — `app/_locale/sign-in/[[...sign-in]]/page.tsx`
- **Layout:** header minimal (wordmark + toggle tema), tarjeta centrada `max-width:432px`.
- Título serif "Bienvenido de nuevo" 38px + subtítulo. Tarjeta `--surface` radio 18px padding 32px: campo Correo (input con icono ✉) y campo Contraseña (estado **focus** = borde `--accent` + halo `box-shadow:0 0 0 3px var(--accent-soft)`). Botón "Iniciar sesión" full-width `--accent`. Pie: "¿No tienes cuenta? **Crear cuenta**" (link `--accent`).

### 3. Crear cuenta — `app/_locale/sign-up/[[...sign-up]]/page.tsx`
- Igual estructura que login + pill mono "GRATIS PARA SIEMPRE". Tres campos (Correo, Contraseña "Mínimo 8 caracteres", Confirmar). Botón "Crear cuenta". Pie a login.

### 4. Generador — `app/_locale/generator/page.tsx` + `SpecForm.tsx` + `SpecHistoryPanel.tsx`
- **Layout:** nav sticky full-width (wordmark · pill idioma · toggle tema · "Cerrar sesión" outline). Debajo, `grid 268px 1fr`.
- **Sidebar historial (`SpecHistoryPanel.tsx`):** fondo `--surface-2`, borde derecho. Cabecera mono "HISTORIAL" + icono colapsar. Entradas: nombre de proyecto + timestamp mono. **Activa** = `--surface` + borde `--accent-border` + sombra-sm; resto plano, hover sutil. La activa muestra el timestamp en `--accent`.
- **Main (`SpecForm.tsx`):** título serif "Describe tu idea" 40px + subtítulo, centrado (max 760px). Tarjeta de formulario `--surface`: label + contador mono "142 / 2000" (en `--accent` al superar 100 chars). Textarea = caja `--bg` borde `--border-2` radio 12px min-height 120px. Botón "Generar especificación" full-width `--accent` con "✦" mono.
- **Estado vacío:** bajo el form, texto serif itálica `--ink-3` "Tu especificación aparecerá aquí" + ayuda.

### 5. Salida de la spec — `SpecOutput.tsx`
- Aparece bajo el formulario tras generar. Cabecera: título serif "Especificación técnica" 26px + botones a la derecha (Copiar / .md / .pdf / Nueva spec). `.md` y `.pdf` son chips mono `--accent-soft`.
- **6 secciones**, cada una tarjeta con header = índice mono `--accent` + label uppercase mono letter-spacing .12em:
  1. **VISIÓN** — destacada: fondo `--accent-soft`, borde `--accent-border`, texto en **serif 21px**.
  2. **USUARIOS OBJETIVO** — tarjeta `--surface`, párrafo `--ink-2`.
  3. **FUNCIONALIDADES** — `grid 2×1fr`: "CAPACIDADES DEL USUARIO" (viñetas `--accent`) y "COMPORTAMIENTOS DEL SISTEMA" (viñetas `--border-2`). Mapea a `groupFeatures()`.
  4. **FLUJOS DE USUARIO** — tarjetas `--surface-3`: nº en círculo `--accent-soft`, nombre, badge "flujo feliz" `--good`. Pasos numerados en chip `--accent-soft`. Pie "error" en caja `--bad-soft`/`--bad`.
  5. **ARQUITECTURA** — tarjeta `--surface`, párrafo.
  6. **REQUISITOS** — `grid 2×1fr`: "INCLUIDO" (✓ `--good`) / "FUERA DE ALCANCE" (✕ `--bad`). Mapea a `splitRequirements()`.

---

## Interactions & Behavior
- **Conmutador de tema (NUEVO):** botón ☾/☀ en cada nav. Aplica `class="dark"` (o `[data-theme="dark"]`) en `<html>`. Persistir en `localStorage` y, si hay sesión, en `user_metadata.theme` (mismo patrón que el locale en `app/api/user-locale/route.ts`). Respetar `prefers-color-scheme` en la primera visita; evitar flash con un script inline en `app/layout.tsx`.
- **Navegación:** "Crear cuenta"→sign-up, "Iniciar sesión"→sign-in, submit login/registro→`/{locale}/generator`, "Cerrar sesión"→signOut (sin cambios de lógica).
- **Form:** contador pasa a `--accent` desde 100 chars (lógica ya existente, solo color). Botón "Generar" con spinner durante streaming. Estados de error en caja `--bad-soft`/`--bad`.
- **Hover:** CTA acento → `--accent-2`. Botones outline → fondo `--surface`/`--bg`. Entradas de historial → fondo `--surface` sutil. Transiciones 150–300ms ease.
- **Focus inputs:** borde `--accent` + halo `0 0 0 3px var(--accent-soft)`.

## State Management
Sin cambios respecto al actual (React `useState`), salvo añadir estado de **tema** (`'light' | 'dark'`) en un provider o en `layout`, con persistencia. El resto (`spec`, `isStreaming`, `currentSpecId`, historial) se mantiene.

## Assets
Ninguno nuevo. El logo es un cuadro `--ink` con la letra "S" en Newsreader itálica (sin imágenes). Iconos: reutilizar los SVG inline existentes recoloreados a `currentColor`/tokens. Emojis ☾/☀/✦/✓/✕ son placeholders — sustituir por los SVG del proyecto si se prefiere.

## Screenshots (`screenshots/`)
Referencia visual de cada pantalla en ambos temas:
- `landing-light.png` / `landing-dark.png`
- `login-light.png` / `login-dark.png`
- `registro-light.png` / `registro-dark.png`
- `generador-light.png` / `generador-dark.png`
- `spec-light.png` / `spec-dark.png` (salida de la spec)

## Files (en este paquete)
- `AI Spec Builder — Rediseño.dc.html` — mockup navegable (abrir en navegador).
- `support.js` — runtime necesario para abrir el mockup.
- `design-tokens.md` — tokens + guía de mapeo a Tailwind.
- `README.md` — este documento (autosuficiente).
