# Feature: Autenticación con Supabase

## Objetivo

Proteger la aplicación con autenticación mediante **Supabase Auth** (email + contraseña), requiriendo sesión activa para acceder al generador y a las APIs de generación. La sesión habilita además el **historial por usuario** persistido en Supabase con RLS.

> Nota histórica: la spec original planteaba Clerk; la implementación final usa Supabase Auth (mismo proveedor que la base de datos, lo que habilita historial por usuario con RLS sin un segundo servicio).

---

## Decisiones de diseño

- **Proveedor**: Supabase Auth (`@supabase/ssr` + `@supabase/supabase-js`), email/password.
- **Scope**: auth + datos por usuario (specs y backlogs con RLS por `auth.uid()`).
- **Rutas públicas**: `/`, `/sign-in`, `/sign-up`. El resto requiere sesión.
- **UI propia**: las páginas de sign-in/sign-up son componentes propios (Tailwind, coherentes con la app), no widgets del proveedor.

---

## 1. Variables de entorno

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

(Ambas públicas/anon. El service-role solo se usa server-side para `/admin/metrics`.)

---

## 2. Middleware — `proxy.ts` (raíz)

`proxy.ts` corre como middleware: refresca la sesión de Supabase (`lib/supabase/middleware.ts` → `updateSession`) y aplica la protección:

- Sin sesión y ruta ≠ `/` ni de auth → redirige a `/sign-in` (con `redirectTo`).
- Con sesión en `/sign-in`|`/sign-up` o en `/` → redirige a `/generator`.

---

## 3. Clientes Supabase — `lib/supabase/`

- `client.ts` — cliente browser.
- `server.ts` — cliente server (Server Components / Route Handlers), gestiona cookies de sesión.
- `middleware.ts` — refresco de sesión en el middleware.
- `admin.ts` — cliente service-role (solo server, bypassa RLS; para lecturas de `/admin/metrics`).

---

## 4. Páginas de autenticación

- `app/sign-in/[[...sign-in]]/page.tsx` y `app/sign-up/[[...sign-up]]/page.tsx`: formularios propios que llaman a `supabase.auth.signInWithPassword` / `signUp` vía el cliente browser.
- Sign-up requiere confirmación por email antes de poder iniciar sesión.

---

## 5. Protección de las API routes (defensa en profundidad)

Cada route de generación verifica la sesión server-side antes de procesar:

```typescript
const supabase = await createSupabaseServerClient();
const { data: { user } } = await supabase.auth.getUser();
if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
```

Luego aplica `checkRateLimit(supabase, user.id)` (ver `FeatureRateLimiting.md`).

---

## 6. Logout

Desde la nav del generador: `supabase.auth.signOut()` (cliente browser) → redirige a `/sign-in`.

---

## 7. Lo que cambió respecto de la idea original

- El historial **ya no es localStorage anónimo**: es por usuario en Supabase con RLS (ver `FeatureHistorialdeSpecs.md`).
- No se usa `@clerk/nextjs` ni middleware de Clerk; toda la auth es Supabase.
