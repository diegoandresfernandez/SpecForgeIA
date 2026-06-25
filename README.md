# AI Spec Forge

Herramienta web que genera especificaciones técnicas completas a partir de una descripción breve de tu idea de producto. Construida con Next.js y Claude (Anthropic).

---

## ¿Qué hace?

Describes tu idea en lenguaje natural. El AI Spec Forge la convierte en una especificación técnica estructurada con 6 secciones:

1. Visión del producto
2. Usuarios y casos de uso
3. Funcionalidades
4. Flujos de usuario
5. Arquitectura
6. Requisitos no funcionales

El resultado lo puedes copiar directamente y usarlo como punto de partida con Claude Code.

---

## Stack

| Componente | Tecnología                        |
| ---------- | --------------------------------- |
| Frontend   | Next.js 16 + React + Tailwind CSS |
| Backend    | API Route de Next.js (Node.js)    |
| IA         | Anthropic SDK → Claude            |
| Auth       | Supabase Auth                     |
| DB         | Supabase (historial de specs)     |
| Deploy     | Vercel                            |

---

## Requisitos

- Node.js 20.9 o superior
- API key de Anthropic — [console.anthropic.com](https://console.anthropic.com)
- Proyecto de Supabase — [supabase.com](https://supabase.com)

---

## Instalación

```bash
# 1. Clona el repositorio
git clone https://github.com/tu-usuario/ai-spec-builder.git
cd ai-spec-builder

# 2. Instala las dependencias
npm install

# 3. Configura las variables de entorno
touch .env.local
# Edita .env.local y añade tus claves de Anthropic y Supabase

# 4. Inicia el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

## Variables de entorno

```env
# Anthropic
ANTHROPIC_API_KEY=tu-api-key-aqui

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

Las claves **nunca se suben a GitHub**. El archivo `.env.local` está incluido en `.gitignore`.

### Obtener claves:

1. **Anthropic**: Accede a [console.anthropic.com](https://console.anthropic.com) → API Keys.
2. **Supabase**:
   - Crea un proyecto en [supabase.com](https://supabase.com)
   - Ve a Settings → API
   - Copia `Project URL` y `anon public key`
   - Crea una tabla `spec_history` (ver esquema abajo)

---

## Esquema de Supabase

Crea la siguiente tabla en tu proyecto Supabase:

```sql
create table spec_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  spec_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- RLS: cada usuario solo ve su propio historial
alter table spec_history enable row level security;

create policy "Users can view their own specs"
  on spec_history for select
  using (auth.uid() = user_id);

create policy "Users can insert their own specs"
  on spec_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own specs"
  on spec_history for delete
  using (auth.uid() = user_id);

create policy "Users can update their own specs"
  on spec_history for update
  using (auth.uid() = user_id);
```

---

## Cómo funciona

```
Usuario → textarea (descripción de la idea)
       → Next.js frontend (protegido por Supabase Auth)
       → API Route /api/generate-spec (verifica sesión)
       → Anthropic SDK → Claude
       → spec estructurada (6 secciones)
       → renderizado en la interfaz
       → guardado en Supabase (por usuario)
       → copiar al portapapeles / exportar .md
```

El prompt del sistema instruye a Claude para generar siempre la misma estructura, asegurando un output consistente y usable.

---

## Idiomas y rutas locales

La aplicación usa internacionalización con locale en URL y está preparada para escalar a más idiomas.

- Locales activos: `en` y `es`
- Rutas base: `/en/...` y `/es/...`
- Selector de idioma en cliente con persistencia en:
  - cookie `lang_pref`
  - `user_metadata.locale` en Supabase (cuando el usuario está autenticado)
- Rutas legacy (`/`, `/sign-in`, `/sign-up`, `/generator`) redirigen a su versión localizada

La resolución de locale y protección de rutas se hace en `proxy.ts`.

---

## Estructura del proyecto

```
ai-spec-builder/
├── app/
│   ├── layout.tsx            — Layout global (define lang HTML desde cookie)
│   ├── [locale]/
│   │   ├── layout.tsx        — Proveedor i18n por locale
│   │   ├── page.tsx          — Home localizada
│   │   ├── generator/page.tsx
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── page.tsx              — Redirección legacy a /{locale}
│   ├── generator/
│   │   └── page.tsx          — Redirección legacy a /{locale}/generator
│   ├── sign-in/
│   │   └── [[...sign-in]]/page.tsx   — Redirección legacy
│   ├── sign-up/
│   │   └── [[...sign-up]]/page.tsx   — Redirección legacy
│   └── api/
│       └── generate-spec/
│           └── route.ts      — API Route: verifica sesión + llama a Claude
│       └── user-locale/
│           └── route.ts      — Persiste idioma (cookie + metadata en Supabase)
├── components/
│   ├── SpecForm.tsx          — Formulario de entrada
│   ├── SpecOutput.tsx        — Visualización de la spec
│   ├── SpecHistoryPanel.tsx  — Panel de historial (conectado a Supabase)
│   └── i18n/
│       ├── I18nProvider.tsx
│       └── LanguageSelector.tsx
├── lib/
│   ├── anthropic.ts          — Cliente de Anthropic SDK
│   ├── spec-history-db.ts    — Funciones server para CRUD en Supabase
│   ├── i18n/
│   │   ├── config.ts         — Configuración de locales y utilidades de rutas
│   │   └── messages.ts       — Diccionario EN/ES
│   ├── supabase/
│   │   ├── client.ts         — Cliente browser de Supabase
│   │   ├── server.ts         — Cliente servidor de Supabase
│   │   ├── middleware.ts     — Actualización de sesión en middleware
│   │   └── env.ts            — Validación de variables de entorno
│   └── ...otros
├── proxy.ts                  — Protección auth + routing i18n por locale
└── README.md
```

---

## Deploy en Vercel

1. Sube el proyecto a GitHub
2. Importa el repo en [vercel.com](https://vercel.com)
3. Añade variables de entorno en Settings:
   - `ANTHROPIC_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Vercel detecta Next.js automáticamente — haz clic en Deploy

Cada push a `main` dispara un nuevo deploy automáticamente.

---

## Flujo de autenticación

1. Usuario no autenticado → redirigido a `/{locale}/sign-in`
2. Puede crear cuenta en `/{locale}/sign-up` o usar email/password existente
3. Al loguearse → redirigido a `/{locale}/generator`
4. `proxy.ts` protege todas las rutas privadas y conserva locale
5. La API `/api/generate-spec` verifica sesión antes de procesar
6. Historial se guarda per-usuario en Supabase (RLS aplicado)

---

## CLAUDE.md

El proyecto incluye un `CLAUDE.md` con el contexto completo del producto. Si continúas el desarrollo con Claude Code, ese archivo le da a Claude todo el contexto necesario para entender el proyecto y hacer cambios coherentes.

---
