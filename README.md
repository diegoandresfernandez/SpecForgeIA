# AI Spec Forge

Herramienta web que convierte cualquier idea de producto en una especificación técnica completa y un backlog estructurado en minutos. Construida con Next.js y Claude (Anthropic).

---

## ¿Qué hace?

Describes tu idea en lenguaje natural. AI Spec Forge genera dos artefactos:

### 1. Especificación técnica (6 secciones)

1. Visión del producto
2. Usuarios y casos de uso
3. Funcionalidades
4. Flujos de usuario
5. Arquitectura
6. Requisitos no funcionales

Exportable como **Markdown** o **PDF**. Guardada en tu historial personal.

### 2. Backlog de producto

A partir de la spec, genera un backlog jerárquico:

- **Épicas** → **Historias de usuario** → **Tareas técnicas** (frontend / backend / design / testing)

Exportable a **GitHub Issues**, **Notion**, **Jira** o **ClickUp**.

### Modelo seleccionable

El usuario elige el modelo de Claude para generar: **Sonnet 4.6** (rápido, por defecto) o **Opus 4.8** (más capaz). La selección se valida contra una whitelist en el servidor (`lib/models.ts`), y el system prompt usa **prompt caching** (`cache_control`) para reducir el costo en tokens de generaciones repetidas.

---

## Stack

| Componente | Tecnología |
|---|---|
| Frontend | Next.js 16 + React + Tailwind CSS |
| Backend | API Routes de Next.js (Node.js) |
| IA | Anthropic SDK → Claude (streaming) |
| Auth | Supabase Auth (email/password) |
| DB | Supabase (historial de specs + backlogs) |
| Deploy | Vercel |

---

## Requisitos

- Node.js 20.9 o superior
- API key de Anthropic — [console.anthropic.com](https://console.anthropic.com)
- Proyecto de Supabase — [supabase.com](https://supabase.com)

---

## Instalación

```bash
# 1. Clona el repositorio
git clone https://github.com/diegoandresfernandez/SpecForgeIA.git
cd SpecForgeIA

# 2. Instala las dependencias
npm install

# 3. Configura las variables de entorno
cp .env.local.example .env.local
# Edita .env.local con tus claves

# 4. Inicia el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

## Variables de entorno

```env
ANTHROPIC_API_KEY=tu-api-key-aqui
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
# Solo para el dashboard /admin/metrics:
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key   # server-only, bypassea RLS — NUNCA exponer al cliente
ADMIN_EMAILS=admin1@ejemplo.com,admin2@ejemplo.com   # allowlist de acceso al dashboard
```

Las claves **nunca se suben a GitHub**. El archivo `.env.local` está incluido en `.gitignore`.

### Cómo obtenerlas

1. **Anthropic**: [console.anthropic.com](https://console.anthropic.com) → API Keys
2. **Supabase**: crea un proyecto → Settings → API → copia `Project URL` y `anon public key`

---

## Esquema de Supabase

Ejecuta estas dos migraciones en el editor SQL de tu proyecto Supabase:

### Tabla `spec_history`

```sql
create table spec_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  spec_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table spec_history enable row level security;

create policy "Users can view their own specs"   on spec_history for select using (auth.uid() = user_id);
create policy "Users can insert their own specs" on spec_history for insert with check (auth.uid() = user_id);
create policy "Users can update their own specs" on spec_history for update using (auth.uid() = user_id);
create policy "Users can delete their own specs" on spec_history for delete using (auth.uid() = user_id);
```

### Tabla `backlog_history`

```sql
create table backlog_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  spec_id uuid references spec_history(id) on delete set null,
  backlog_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table backlog_history enable row level security;

create policy "Users can view their own backlogs"   on backlog_history for select using (auth.uid() = user_id);
create policy "Users can insert their own backlogs" on backlog_history for insert with check (auth.uid() = user_id);
create policy "Users can update their own backlogs" on backlog_history for update using (auth.uid() = user_id);
create policy "Users can delete their own backlogs" on backlog_history for delete using (auth.uid() = user_id);
```

### Tabla + función `rate_limits` / `check_rate_limit`

Soportan el rate limiter persistente por usuario (`lib/rate-limiter.ts`). La tabla no
tiene políticas RLS: solo la accede la función `check_rate_limit` (SECURITY DEFINER),
que cuenta de forma atómica y por eso es consistente entre instancias serverless.

```sql
create table rate_limits (
  key text primary key,
  count int not null default 0,
  reset_at timestamptz not null
);

alter table rate_limits enable row level security;
-- Sin políticas a propósito: el acceso es exclusivamente vía check_rate_limit().

create or replace function check_rate_limit(
  p_key text,
  p_max int,
  p_window_seconds int
)
returns table(allowed boolean, retry_after int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now   timestamptz := now();
  v_count int;
  v_reset timestamptz;
begin
  select rl.count, rl.reset_at into v_count, v_reset
  from rate_limits rl
  where rl.key = p_key
  for update;

  if not found or v_now >= v_reset then
    insert into rate_limits (key, count, reset_at)
    values (p_key, 1, v_now + make_interval(secs => p_window_seconds))
    on conflict (key) do update
      set count = 1, reset_at = v_now + make_interval(secs => p_window_seconds);
    return query select true, 0;
    return;
  end if;

  if v_count >= p_max then
    return query select false, ceil(extract(epoch from (v_reset - v_now)))::int;
    return;
  end if;

  update rate_limits set count = count + 1 where key = p_key;
  return query select true, 0;
end;
$$;
```

### Tabla `generation_events`

Observabilidad de cada generación (volumen, costo, tasa de error, latencia, cache hit
rate, adopción de modelo). La escribe `recordGeneration` (`lib/generation-metrics.ts`)
después de cada generación. **Solo metadata: nunca la idea del usuario ni el contenido
generado.** El cliente solo inserta; la analítica se lee con service role / dashboard,
por eso no hay policy de `select`.

```sql
create table generation_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('spec', 'backlog')),
  model text not null,
  locale text not null,
  status text not null check (status in ('success', 'error')),
  error_kind text,
  latency_ms integer not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cache_read_tokens integer not null default 0,
  cache_write_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  created_at timestamp with time zone default now()
);

alter table generation_events enable row level security;

create policy "Users can insert their own generation events"
  on generation_events for insert with check (auth.uid() = user_id);
-- Sin policy de select a propósito: la analítica se lee vía service role / dashboard.
```

---

## Cómo funciona

```
Usuario → escribe su idea de producto
        → Next.js (protegido por Supabase Auth)
        → /api/generate-spec  → Claude (streaming)  → spec 6 secciones
        → spec guardada en Supabase (historial)
        → exportar como Markdown o PDF
        ↓
        → /api/generate-backlog → Claude (streaming) → epics/stories/tasks
        → backlog guardado en Supabase (vinculado a la spec)
        → exportar a GitHub / Notion / Jira / ClickUp
```

Las respuestas de Claude se transmiten en streaming para que el usuario vea el contenido generarse en tiempo real.

---

## Idiomas

El **routing por locale está desactivado**: las rutas son planas (`/`, `/generator`, …), sin prefijo `/en` ni `/es`. El idioma del **contenido** igual se resuelve por cookie:

- Locales de contenido: `en` y `es`
- El idioma sale de la cookie `lang_pref`, leída en el layout raíz (`app/layout.tsx` → `<html lang>` + `I18nProvider`). No depende de la URL.
- El selector de idioma persiste la preferencia en cookie y en Supabase (`user_metadata.locale`) vía `/api/user-locale`
- `proxy.ts` redirige cualquier URL con prefijo de locale (`/en/...`, `/es/...`) a la ruta sin prefijo
- `app/_locale/` contiene las viejas páginas con prefijo de locale y está **dormido** (no se sirve)

---

## Estructura del proyecto

```
SpecForgeIA/
├── app/                                  # Rutas activas planas (routing i18n desactivado)
│   ├── layout.tsx                        — Layout raíz: <html lang> + I18nProvider desde cookie lang_pref
│   ├── page.tsx                          — Landing / home (pública)
│   ├── generator/page.tsx                — Generador (server wrapper: resuelve isAdmin → GeneratorClient)
│   ├── sign-in/ / sign-up/               — Login / registro (email+password)
│   ├── admin/metrics/page.tsx            — Dashboard de observabilidad (solo admin)
│   ├── _locale/                          — DORMIDO: viejas páginas con prefijo de locale, no se sirven
│   └── api/
│       ├── generate-spec/route.ts        — POST: genera spec vía Claude
│       ├── generate-backlog/route.ts     — POST: genera backlog vía Claude
│       └── user-locale/route.ts          — POST: persiste idioma preferido
├── components/
│   ├── GeneratorClient.tsx              — UI del generador (cliente); recibe isAdmin del server
│   ├── SpecForm.tsx                      — Formulario de entrada con chips de ejemplo
│   ├── SpecOutput.tsx                    — Visor de spec + exportar MD/PDF
│   ├── SpecHistoryPanel.tsx              — Panel de historial de specs
│   ├── SpecSkeleton.tsx                  — Skeleton de carga
│   ├── BacklogOutput.tsx                 — Visor de backlog + exportar
│   ├── ThemeToggle.tsx                   — Toggle dark/light mode
│   ├── spec-editor/                      — Edición inline de spec (en desarrollo)
│   ├── backlog-editor/                   — Edición inline de backlog (en desarrollo)
│   └── i18n/
│       ├── I18nProvider.tsx
│       └── LanguageSelector.tsx
├── lib/
│   ├── anthropic.ts                      — Cliente Anthropic SDK
│   ├── models.ts                         — Whitelist de modelos Claude + resolveModel
│   ├── pricing.ts                        — Pricing por modelo + estimateCostUsd
│   ├── generation-metrics.ts            — recordGeneration → tabla generation_events
│   ├── generation-metrics-db.ts         — computeGenerationMetrics + getGenerationMetrics (dashboard)
│   ├── admin.ts                          — isAdminEmail (allowlist ADMIN_EMAILS)
│   ├── validate-spec.ts                  — Validación de estructura de spec
│   ├── stream-error.ts                   — ERROR_MARKER + closeStreamWithError (errores en streaming)
│   ├── rate-limiter.ts                   — Rate limiter por usuario (Supabase, RPC check_rate_limit)
│   ├── spec-history-db.ts                — CRUD specs en Supabase (6 funciones)
│   ├── backlog-db.ts                     — CRUD backlogs en Supabase (4 funciones)
│   ├── backlog-types.ts                  — Tipos Backlog/Epic/Story/Task
│   ├── backlog-export.ts                 — Export a GitHub/Notion/Jira/ClickUp
│   ├── markdown-export.ts                — Spec → Markdown
│   ├── pdf-export.ts                     — Spec → PDF (window.print + @media print)
│   ├── i18n/
│   │   ├── config.ts                     — Configuración de locales
│   │   └── messages.ts                   — Diccionario EN/ES
│   └── supabase/
│       ├── client.ts / server.ts
│       ├── admin.ts                       — Cliente service-role (server-only)
│       ├── middleware.ts
│       └── env.ts
├── proxy.ts                              — Middleware: refresca sesión + protección de auth (redirige prefijos de locale a rutas planas)
├── __tests__/                            — Tests unitarios (Vitest, 148 tests)
├── e2e/                                  — Smoke tests (Playwright)
└── CLAUDE.md                             — Contexto del proyecto para Claude Code
```

---

## Tests

```bash
npm test                  # 148 tests unitarios (~1s)
npm run test:coverage     # Reporte de cobertura (>80% en todas las métricas)
npx playwright test       # E2E (requiere servidor en :3000)
```

Cobertura actual: **94% statements · 87% branches · 97% functions · 95% lines**

Stack de testing: Vitest + happy-dom + @testing-library/react + Playwright.

---

## Versionado

El proyecto sigue **Semantic Versioning**. Cada commit+push incluye un bump de versión en `package.json`:

| Tipo de cambio | Qué subir | Ejemplo |
|---|---|---|
| Docs, tests, chores, fixes menores | **patch** `x.x.X` | 1.2.0 → 1.2.1 |
| Feature nueva, mejora funcional | **minor** `x.X.0` | 1.2.1 → 1.3.0 |
| Breaking change, rediseño mayor | **major** `X.0.0` | 1.3.0 → 2.0.0 |

---

## Deploy en Vercel

1. Sube el proyecto a GitHub
2. Importa el repo en [vercel.com](https://vercel.com)
3. Añade variables de entorno **en el environment correcto** (Production / Preview): `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (y `SUPABASE_SERVICE_ROLE_KEY` + `ADMIN_EMAILS` para `/admin/metrics`)
4. Vercel detecta Next.js automáticamente — clic en Deploy

### Estrategia de ramas y entornos

```
feature/*  ──PR──▶  develop  ──PR──▶  main
   │                  │                 │
 Preview           Preview          Production
```

- **Production Branch = `main`** (Vercel → Settings → Git → Production Branch). Cada merge a `main` despliega a **Producción** automáticamente.
- `develop` y las ramas `feature/*` generan despliegues **Preview** (URL única por rama/PR).
- Flujo: `feature/*` → PR → `develop` (Preview para testear) → PR `develop` → `main` (Producción).

### CI (gate antes de mergear)

`.github/workflows/ci.yml` corre en cada PR a `develop` y `main`: `npm run lint`, `npm test` y `npm run build`.

Para que un merge roto **no** llegue a producción, activá **branch protection** en `main`:

1. GitHub → Settings → Branches → Add branch ruleset (o rule) para `main`
2. Activá **Require status checks to pass before merging** y seleccioná el check **`verify`**
3. (Opcional) **Require a pull request before merging** para forzar el flujo vía PR

Con eso, `main` solo acepta merges con CI en verde, y Vercel solo despliega a prod código que pasó lint + tests + build.

---

## Flujo de autenticación

1. Usuario no autenticado → redirigido a `/sign-in` por `proxy.ts`
2. Puede crear cuenta en `/sign-up` o iniciar sesión con email/password
3. Al autenticarse → redirigido a `/generator` desde `/`
4. `proxy.ts` protege todas las rutas privadas (refresca la sesión de Supabase)
5. Las APIs verifican sesión antes de procesar cualquier petición
6. Historial guardado por usuario en Supabase (RLS aplicado)

---

## CLAUDE.md

El proyecto incluye un `CLAUDE.md` con el contexto técnico completo. Si continúas el desarrollo con Claude Code, ese archivo le da a Claude todo lo necesario para entender la arquitectura y hacer cambios coherentes.
