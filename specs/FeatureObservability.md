# Feature: Observabilidad de generaciones + dashboard admin

## Qué hace

Registra cada generación de spec/backlog como un evento de metadata en Supabase, y expone un **dashboard admin** en `/admin/metrics` con volumen, costo estimado, tasa de error, latencia, cache hit rate y adopción de modelo.

---

## Por qué

Un producto con costo por uso necesita visibilidad: cuánto se genera, cuánto cuesta, cuánto falla, si el prompt caching funciona y qué modelos se usan.

---

## Registro — `lib/generation-metrics.ts`

`recordGeneration(supabase, event)` inserta una fila en `generation_events` tras cada generación (éxito y error). **Solo metadata: nunca la idea del usuario ni el contenido generado.** Nunca lanza (un fallo de logging no debe romper la generación). El costo se estima con `lib/pricing.ts` (`estimateCostUsd`, incluye multiplicadores de cache read/write).

```sql
create table generation_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('spec','backlog')),
  model text not null,
  locale text not null,
  status text not null check (status in ('success','error')),
  error_kind text,
  latency_ms integer not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cache_read_tokens integer not null default 0,
  cache_write_tokens integer not null default 0,
  estimated_cost_usd numeric(10,6) not null default 0,
  created_at timestamptz default now()
);
-- RLS: solo insert por usuario; SIN policy de select (la analítica se lee con service-role).
```

---

## Dashboard — `/admin/metrics`

- Server Component. Gate de admin por `isAdminEmail` (`lib/admin.ts`, allowlist `ADMIN_EMAILS`): no-admin → `/generator`, sin sesión → `/sign-in`.
- Lee con el **cliente service-role** (`lib/supabase/admin.ts`) porque la tabla no tiene policy de select.
- Agrega con `computeGenerationMetrics` (función pura, testeada) en `lib/generation-metrics-db.ts` (últimos 30 días).
- Localizado (en/es por cookie) y con `ThemeToggle` + `LanguageSelector`.
- Link "Metrics" en la nav del generador, visible **solo** para admins (resuelto server-side; `ADMIN_EMAILS` nunca llega al cliente).

---

## Env vars

- `SUPABASE_SERVICE_ROLE_KEY` — server-only, para leer `generation_events`.
- `ADMIN_EMAILS` — allowlist separada por comas.

---

## Criterios de aceptación

- [ ] Cada generación (éxito y error) registra un evento de metadata (sin contenido del usuario)
- [ ] `recordGeneration` nunca lanza
- [ ] `/admin/metrics` solo accesible para admins; lee con service-role
- [ ] Muestra volumen, error rate, costo estimado, latencia, cache hit rate, por modelo y por tipo
- [ ] El link "Metrics" aparece solo para admins

---

## No incluye

- Vistas SQL agregadas reutilizables fuera de la app (las agregaciones se calculan en la página)
- Saldo/crédito real de la API key (Anthropic no lo expone por API; solo en la Console)
- Export de las métricas o alertas
