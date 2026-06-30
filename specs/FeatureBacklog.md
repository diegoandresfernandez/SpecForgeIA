# Feature: Generación y export de Backlog

## Qué hace

A partir de una spec generada, produce un **backlog de producto** jerárquico (épicas → historias de usuario → tareas técnicas) mediante Claude en streaming, lo persiste ligado a la spec, y permite exportarlo a herramientas de gestión.

---

## Por qué

La spec describe *qué* construir; el backlog lo vuelve accionable para un equipo. Generarlo desde la misma spec evita re-tipear y mantiene coherencia.

---

## Estructura

- **Épica** → título + descripción
- **Historia** → en formato "Como [rol], quiero [acción] para [beneficio]", con criterios de aceptación
- **Tarea** → título + `type` ∈ `frontend | backend | design | testing`

Tipos y guard en `lib/backlog-types.ts` (`Backlog`, `BacklogEpic`, `BacklogStory`, `BacklogTask`, `isValidBacklog`).

---

## Flujo

1. Con una spec a la vista, el usuario pulsa "generar backlog".
2. `POST /api/generate-backlog` verifica sesión → `checkRateLimit` → `resolveModel(body.model)` → `anthropic.messages.stream()` (system con `cache_control`, output en el idioma del usuario).
3. Se transmite en streaming a `BacklogOutput`; al terminar se valida con `isValidBacklog`.
4. Se guarda en `backlog_history` ligado a la spec por `spec_id`.

---

## Persistencia — tabla `backlog_history`

```sql
create table backlog_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  spec_id uuid references spec_history(id) on delete set null,
  backlog_json jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
-- RLS por auth.uid() = user_id
```

Funciones en `lib/backlog-db.ts` (`"use server"`): `saveBacklogDB`, `getBacklogBySpecIdDB`, `updateBacklogDB`, `deleteBacklogDB`.

---

## Export — `lib/backlog-export.ts`

Convierte el backlog a formato **GitHub Issues, Notion, Jira y ClickUp** (copiar al portapapeles desde `BacklogOutput`).

---

## Criterios de aceptación

- [ ] El backlog solo se puede generar a partir de una spec válida (se valida la estructura de la spec en el server)
- [ ] La generación es en streaming y respeta el idioma del usuario y el modelo seleccionado
- [ ] El resultado valida `isValidBacklog` antes de mostrarse/guardarse
- [ ] Se persiste ligado a la spec por `spec_id` (RLS por usuario)
- [ ] Exportable a GitHub / Notion / Jira / ClickUp
- [ ] Los errores se señalizan vía `ERROR_MARKER` (igual que la spec)

---

## No incluye

- Push automático a las APIs de GitHub/Jira/etc. (solo genera el formato para copiar)
- Estimaciones (story points / t-shirt sizing)
- Edición inline del backlog más allá de lo ya existente (in progress en `backlog-editor/`)
