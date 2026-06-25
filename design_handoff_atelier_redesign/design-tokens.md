# AI Spec Builder — Rediseño "Atelier"

Dirección visual: **suave y premium**, neutros cálidos (crema/piedra) con un **acento arcilla** contenido (monocromo, sin degradados). Soporta modo claro y oscuro.

Mockup de referencia: `AI Spec Builder — Rediseño.dc.html` (navegable, con conmutador claro/oscuro y barra para saltar entre pantallas).

---

## Tipografía (Google Fonts)

| Rol | Fuente | Uso |
| --- | --- | --- |
| Display / titulares | **Newsreader** (serif, incluye itálica) | H1, títulos de sección de spec, números decorativos |
| UI / texto | **Hanken Grotesk** | Todo el cuerpo, botones, labels |
| Mono / metadatos | **JetBrains Mono** | Eyebrows, índices `01..06`, timestamps, contador, chips `.md/.pdf` |

```
https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400;1,6..72,500&family=Hanken+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap
```

Detalle clave del look: en el H1, la palabra acento va en **itálica serif y color arcilla** (ej. *especificación*).

---

## Tokens de color (CSS variables)

El modo oscuro se activa con `[data-theme="dark"]` en el contenedor raíz. Mapea 1:1 a `darkMode: 'class'` / `dark:` en Tailwind.

```css
:root{
  --bg:#FAF6EF; --surface:#FFFFFF; --surface-2:#F6EFE3; --surface-3:#FBF7F0;
  --ink:#2B2620; --ink-2:#6B6253; --ink-3:#A89B83;
  --border:#ECE3D3; --border-2:#E1D6C3;
  --accent:#B0542E; --accent-2:#98461F; --accent-ink:#FAF6EF;
  --accent-soft:#F4E7DC; --accent-border:#EAD3C2;
  --ink-btn:#2B2620; --ink-btn-ink:#FAF6EF;
  --good:#4F7A52; --good-soft:#E9F0E6; --bad:#B0432E; --bad-soft:#F6E5E0;
}
[data-theme="dark"]{
  --bg:#1F1B16; --surface:#2A241E; --surface-2:#241F19; --surface-3:#2E2820;
  --ink:#F2EADD; --ink-2:#B7AB97; --ink-3:#867A68;
  --border:#3A322A; --border-2:#483F34;
  --accent:#DB8E5F; --accent-2:#E7A074; --accent-ink:#211A13;
  --accent-soft:#33271E; --accent-border:#4A3A2C;
  --ink-btn:#F2EADD; --ink-btn-ink:#211A13;
  --good:#8FB286; --good-soft:#272E22; --bad:#D98A6E; --bad-soft:#33231C;
}
```

| Token | Rol |
| --- | --- |
| `--bg` | Fondo de página |
| `--surface` | Tarjetas, inputs, nav |
| `--surface-2` | Sidebar de historial, barras placeholder |
| `--surface-3` | Tarjetas de flujo (un paso más sutil) |
| `--ink` / `--ink-2` / `--ink-3` | Texto principal / secundario / tenue (mono) |
| `--border` / `--border-2` | Hairline / borde más marcado (inputs, pills) |
| `--accent` | Arcilla. CTA primario, índices, marcadores, palabra acento del H1 |
| `--accent-ink` | Texto sobre acento (crema en claro, espresso en oscuro → contraste AA) |
| `--accent-soft` / `--accent-border` | Fondo y borde de chips/badges/sección Visión |
| `--ink-btn` / `--ink-btn-ink` | Botón sólido neutro (nav "Crear cuenta"); se invierte en oscuro |
| `--good` / `--bad` (+ `-soft`) | "Incluido"/"flujo feliz" y "fuera de alcance"/"error" |

> Nota: el acento es **un solo color** (sin el arcoíris por sección del diseño anterior). La jerarquía la dan tipografía, neutros y espacio — no más colores.

### Sombras / radios
```css
--shadow-sm:0 1px 2px rgba(43,38,32,.06);
--shadow-md:0 1px 3px rgba(43,38,32,.08),0 10px 30px rgba(43,38,32,.06);
--shadow-lg:0 24px 60px rgba(43,38,32,.12);   /* en oscuro suben a rgba(0,0,0,.3–.45) */
```
Radios: tarjetas `14–18px`, inputs/botones `10–12px`, pills/badges `99px`, chips de paso `6px`.

---

## Mapa a Tailwind

1. `tailwind.config` → `darkMode: 'class'` y aplica `data-theme` o `class="dark"` en `<html>`.
2. Define los tokens como CSS variables en `globals.css` (bloque `:root` + `.dark`) y referencia con `theme.extend.colors` usando `rgb(var(--x) / <alpha-value>)` **o** simplemente `colors:{ bg:'var(--bg)', ... }`.
3. Sustituye las clases índigo/violeta actuales:
   - `from-indigo-600 to-violet-600` (texto y botones con degradado) → `bg-[var(--accent)] text-[var(--accent-ink)]` (sólido, sin gradiente).
   - Texto con gradiente del H1 → color sólido `--ink` + `<span>` acento en itálica serif.
   - Blobs difuminados / glassmorphism del fondo → eliminar; fondo plano `--bg`.
   - `rounded-2xl border-gray-200 bg-white` → `--surface` + `--border`.

Componentes afectados: `app/_locale/page.tsx` (landing), `sign-in` / `sign-up`, `_locale/generator/page.tsx` (nav + layout), `SpecForm.tsx`, `SpecOutput.tsx`, `SpecHistoryPanel.tsx`, `LanguageSelector.tsx`. El conmutador de tema es nuevo: persiste en `localStorage` + (si autenticado) `user_metadata.theme`, igual que ya hacéis con el locale.
