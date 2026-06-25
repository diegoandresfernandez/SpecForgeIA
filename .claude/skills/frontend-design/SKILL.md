---
name: frontend-design
description: Reviews or implements UI components and pages following the AI Spec Forge design system (Next.js + React + Tailwind CSS). Checks visual consistency, accessibility, responsiveness, and Tailwind conventions.
---

# /frontend-design — Diseño y revisión de UI

Esta skill cubre dos modos de uso:

- **Revisión** (`/frontend-design review <archivo>`): analiza un componente o página existente y devuelve un informe con problemas y mejoras.
- **Implementación** (`/frontend-design <descripción>`): crea o modifica un componente siguiendo el sistema de diseño del proyecto.

---

## Sistema de diseño del proyecto

### Paleta de colores

| Rol                        | Clase Tailwind                                                                |
| -------------------------- | ----------------------------------------------------------------------------- |
| Primario (acciones, focus) | `indigo-600` / hover `indigo-700`                                             |
| Texto principal            | `text-gray-900`                                                               |
| Texto secundario / muted   | `text-gray-500`                                                               |
| Placeholder                | `placeholder-gray-400`                                                        |
| Bordes                     | `border-gray-200` / `border-gray-300`                                         |
| Fondo de página            | `bg-gray-50`                                                                  |
| Fondo de tarjetas y inputs | `bg-white`                                                                    |
| Error                      | `bg-red-50` + `border-red-200` + `text-red-700`                               |
| Éxito / confirmación       | `text-emerald-600`                                                            |
| Deshabilitado              | `disabled:opacity-60` / `disabled:cursor-not-allowed` / `disabled:bg-gray-50` |

### Bordes y sombras

- Bordes redondeados: `rounded-xl` (botones, inputs, cards pequeñas), `rounded-2xl` (cards grandes)
- Sombra estándar: `shadow-sm`
- Borde de separación: `border border-gray-200`

### Tipografía

| Uso                  | Clases                                            |
| -------------------- | ------------------------------------------------- |
| Título principal     | `text-5xl font-bold tracking-tight text-gray-900` |
| Título de sección    | `text-2xl font-bold text-gray-900`                |
| Subtítulo            | `text-xl text-gray-500`                           |
| Label de campo       | `text-sm font-semibold text-gray-700`             |
| Texto de cuerpo      | `text-base text-gray-900`                         |
| Texto pequeño / meta | `text-sm text-gray-500`                           |
| Texto muy pequeño    | `text-xs text-gray-400`                           |

### Botones

**Primario:**

```
rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm
hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
disabled:opacity-60 disabled:cursor-not-allowed transition
```

**Secundario (outlined):**

```
rounded-xl border border-gray-300 bg-white px-6 py-3 text-base font-semibold text-gray-700 shadow-sm
hover:bg-gray-50 transition
```

### Inputs y textarea

```
w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900
placeholder-gray-400 shadow-sm resize-none
focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed transition
```

### Tarjetas (cards)

```
rounded-2xl border border-gray-200 bg-white p-6 shadow-sm
```

### Mensajes de error

```
rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700
```

### Espaciado y layout

- Gap estándar entre elementos apilados: `gap-4`
- Gap entre elementos inline: `gap-2`
- Padding de página: `px-4`
- Contenedor máximo: `max-w-2xl mx-auto w-full`
- Página centrada: `min-h-screen flex flex-col items-center justify-center`

---

## Modo revisión (`/frontend-design review`)

Analiza el archivo indicado y produce un informe estructurado con estas secciones:

### 1. Consistencia visual

- ¿Los colores, radios y sombras siguen la paleta del proyecto?
- ¿Los tamaños de texto y pesos son coherentes con la tabla de tipografía?
- ¿Los botones e inputs siguen los patrones definidos?

### 2. Accesibilidad

Comprueba:

- `<label>` asociado a cada input con `htmlFor` e `id` coincidentes
- `aria-label` o `aria-hidden` en iconos SVG decorativos
- Estados `focus:` visibles en todos los elementos interactivos
- Contraste suficiente (no usar `text-gray-300` sobre blanco para contenido importante)
- Semántica HTML correcta (`<button>` para acciones, `<a>` para navegación, encabezados jerárquicos)

### 3. Responsividad

- ¿El layout funciona en móvil (`sm:`, `md:`)?
- ¿Los grids y flex se adaptan correctamente?
- ¿El texto no se desborda en pantallas pequeñas?

### 4. Convenciones Tailwind

- Sin clases inline con valores arbitrarios (`w-[237px]`) salvo que sean estrictamente necesarios
- Sin archivos CSS externos — todo en clases Tailwind
- Sin `!important` (`!` prefix en Tailwind) salvo casos excepcionales
- Orden lógico de clases: layout → spacing → typography → colors → states → transitions

### 5. Problemas encontrados y mejoras sugeridas

Formato de salida del informe:

```
## Revisión: <nombre del archivo>

### Problemas críticos (rompen accesibilidad o funcionalidad)
- [ ] <problema> — <línea aproximada> — <sugerencia>

### Mejoras de consistencia visual
- [ ] <problema> — <sugerencia con clase Tailwind correcta>

### Sugerencias menores
- [ ] <observación>

### Puntuación
Accesibilidad: X/5 | Consistencia: X/5 | Responsividad: X/5
```

---

## Modo implementación (`/frontend-design <descripción>`)

Pasos:

### 1. Entender el requisito

Identifica:

- ¿Es un componente nuevo o una modificación de uno existente?
- ¿Qué datos/props necesita?
- ¿Es `'use client'` o puede ser un Server Component?

### 2. Verificar componentes existentes

Antes de crear algo nuevo, comprueba si ya existe en `components/`. Si existe, modifica en lugar de duplicar.

### 3. Implementar siguiendo el sistema de diseño

- Usa **exclusivamente** clases Tailwind del sistema de diseño definido arriba
- Mantén los componentes pequeños y enfocados; extrae subcomponentes si el JSX supera ~80 líneas
- No añadas dependencias externas de UI (shadcn, MUI, etc.) salvo que el usuario lo pida explícitamente
- Usa `'use client'` solo cuando haya interactividad real (hooks de estado o efectos)

### 4. Incluir estados completos

Todo componente interactivo debe tener:

- Estado normal
- Estado hover/focus
- Estado deshabilitado (si aplica)
- Estado de carga (si aplica)
- Estado de error (si aplica)

### 5. Verificar accesibilidad antes de entregar

- Labels en todos los inputs
- `aria-*` en iconos y elementos dinámicos
- Focus visible en todos los elementos interactivos
- Texto alternativo en imágenes

---

## Reglas generales

1. **No modifiques `globals.css`** — todo el estilo va en clases Tailwind.
2. **No uses variables CSS arbitrarias** — usa los tokens de Tailwind del proyecto.
3. **No instales librerías de componentes** sin autorización explícita.
4. **No uses `@apply`** en CSS para reproducir patrones que ya existen como clases reutilizables.
5. Cuando tengas dudas sobre si un color o tamaño es correcto, usa el más cercano del sistema de diseño definido arriba.
