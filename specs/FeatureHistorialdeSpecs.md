# Feature: Historial de Specs (Supabase)

## Objetivo

Persistir cada spec generada **por usuario** en Supabase (no en localStorage) para que el usuario pueda recuperar, renombrar, editar y borrar specs anteriores desde cualquier dispositivo, con aislamiento por RLS.

> Nota histórica: la primera versión usaba localStorage anónimo por device (`lib/spec-history.ts`, aún presente como legacy). Al sumar auth con Supabase, el historial pasó a la base de datos por usuario.

---

## 1. Almacenamiento — tabla `spec_history`

```sql
create table spec_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  spec_json jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table spec_history enable row level security;
-- Políticas: select/insert/update/delete restringidas a auth.uid() = user_id
```

`project_name` se deriva de `spec.vision` al guardar. RLS garantiza que cada usuario solo ve/edita lo suyo.

---

## 2. Funciones de acceso — `lib/spec-history-db.ts` (`"use server"`)

| Función | Descripción |
|---|---|
| `saveSpecDB(spec)` | Inserta una nueva spec del usuario actual. Devuelve la entrada creada. |
| `listSpecsDB()` | Lista las specs del usuario (orden reciente). |
| `getSpecDB(id)` | Obtiene una spec por id. |
| `renameSpecDB(id, name)` | Renombra `project_name`. |
| `updateSpecDB(id, spec)` | Actualiza el `spec_json` (edición inline). |
| `deleteSpecDB(id)` | Borra la entrada. |

Son **server actions** (`"use server"`): la verificación de usuario y RLS ocurre server-side.

---

## 3. Punto de guardado

En `GeneratorClient.tsx`, dentro de `handleResult(spec)`: se llama `saveSpecDB(spec)`, se guarda el `id` devuelto como `currentSpecId`, se refresca el historial y se muestra la spec. No se guarda durante el streaming (la spec se valida recién al terminar).

---

## 4. Componente: `SpecHistoryPanel`

`components/SpecHistoryPanel.tsx` — panel lateral colapsable que carga el historial **async** con `listSpecsDB()` al montar y cuando cambia `refreshKey`. Muestra nombre, fecha relativa y borrar; resalta la entrada `currentId`; tiene estado vacío y de carga.

Props: `{ currentId, refreshKey, onSelect, onDelete }`.

---

## 5. Restauración de estado

`handleSelectHistory(entry)` setea `spec = entry.spec_json` y `currentSpecId = entry.id`. Los botones de export (MD/PDF) y la generación de backlog operan sobre `spec` en runtime, así que restaurar la entrada restaura exactamente lo exportable.

---

## 6. Relación con el backlog

El backlog generado desde una spec se liga a ella por `spec_id` en `backlog_history` (ver `FeatureBacklog.md`).
