# Feature: Rate limiting por usuario (Supabase)

## Qué hace

Limita la cantidad de generaciones por usuario en una ventana de tiempo, para proteger el costo de la API de Anthropic. El estado vive en Supabase (no en memoria), por lo que es **consistente entre instancias serverless** de Vercel.

> Nota histórica: la spec original mencionaba "rate limiting básico". La primera implementación fue un `Map` en memoria por IP (no persistía en serverless); se reemplazó por uno persistente por `user.id`.

---

## Cómo funciona

- `lib/rate-limiter.ts` → `checkRateLimit(supabase, key)` llama a la función Postgres `check_rate_limit` vía RPC.
- La clave es el `user.id` autenticado (no la IP).
- El conteo es **atómico** dentro de la función (`SECURITY DEFINER`, `select ... for update`), así que la ventana es consistente aunque haya varias instancias.
- **Fail-open**: si la DB falla, se permite la request (el rate limiting es un guard, no debe romper la generación para todos). El error se loguea server-side.

---

## Tabla + función

```sql
create table rate_limits (
  key text primary key,
  count int not null default 0,
  reset_at timestamptz not null
);
alter table rate_limits enable row level security;
-- Sin políticas: el acceso es exclusivamente vía check_rate_limit() (SECURITY DEFINER).

create function check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns table(allowed boolean, retry_after int) ...
```

Ventana/límite actuales: 5 requests por 60 s por usuario.

---

## Integración

Toda route de generación llama `checkRateLimit(supabase, user.id)` **después** de verificar la sesión y **antes** de procesar. Si no está permitido, devuelve `429` con header `Retry-After`.

---

## Criterios de aceptación

- [ ] El estado persiste en Supabase (no en memoria) y es consistente entre instancias
- [ ] La clave es `user.id`, no la IP
- [ ] El conteo es atómico (función SECURITY DEFINER)
- [ ] Excedido el límite → `429` + `Retry-After`
- [ ] Fail-open ante error de DB (no rompe la generación)

---

## No incluye

- Límites por plan/tier (un único límite global por usuario)
- Backend alternativo (Redis/Upstash) — se eligió Supabase por consistencia con el resto del stack
