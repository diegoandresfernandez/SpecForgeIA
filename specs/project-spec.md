# AI Spec Forge

## Especificación Técnica de Producto

_Documento vivo — refleja el estado actual del producto (v1.6.x), no la visión fundacional._
_Para el detalle de implementación y convenciones ver `CLAUDE.md` y `README.md`._

---

## Sección 1 — Visión del producto

AI Spec Forge convierte cualquier idea de producto en una **especificación técnica completa** en minutos, y además genera un **backlog de producto** estructurado (épicas → historias → tareas) ligado a cada spec — para que entrepreneurs y equipos lleguen al desarrollo sin perder semanas en documentación.

---

## Sección 2 — Usuarios y casos de uso

**Usuario principal:** emprendedor o equipo pequeño con una idea de producto. **Requiere cuenta** (la app no es pública: hay que registrarse / iniciar sesión).

**Casos de uso:**

- Describir una idea en lenguaje natural y recibir una spec técnica estructurada (6 secciones).
- Generar, a partir de la spec, un backlog ejecutable listo para llevar a GitHub / Jira / Notion / ClickUp.
- Iterar: editar la spec inline, regenerar, y mantener un historial por usuario.
- Validar viabilidad técnica antes de invertir en desarrollo.

---

## Sección 3 — Funcionalidades

### Cuenta y acceso
- El usuario debe registrarse / iniciar sesión (Supabase Auth, email + contraseña) para usar la app.
- La home `/` es pública; el generador y el resto requieren sesión.

### Generación de spec
- El usuario describe su idea en un textarea (con chips de ejemplo), sin jerga técnica.
- El usuario puede **elegir el modelo** de Claude: Sonnet 4.6 (rápido, por defecto) u Opus 4.8 (más capaz).
- El sistema genera una spec de **6 secciones fijas** (visión, usuarios, features, flujos, arquitectura, requisitos), **en streaming** y **en el idioma del usuario** (en/es).
- El usuario puede editar la spec inline y regenerar.

### Backlog
- Desde una spec, el sistema genera un backlog jerárquico (épicas → historias → tareas, con tipo de tarea) en streaming, ligado a la spec por `spec_id`.
- Exportable a **GitHub Issues, Notion, Jira y ClickUp**.

### Persistencia e historial (por usuario, en Supabase)
- Cada spec y cada backlog se guardan automáticamente tras generarse.
- El usuario ve su historial de specs, puede seleccionarlas, renombrarlas, editarlas y borrarlas (RLS garantiza que solo ve lo suyo).

### Exportación
- Spec → Markdown y PDF (100% cliente).
- Backlog → formatos GitHub / Notion / Jira / ClickUp.

### Operación
- Rate limiting por usuario en las rutas de generación (protege el costo de la API).
- Observabilidad: cada generación se registra; hay un dashboard admin en `/admin/metrics`.

---

## Sección 4 — Flujos de usuario

### Camino feliz — spec
1. Usuario sin sesión → `/sign-in`. Tras autenticarse → `/generator`.
2. Describe su idea, elige modelo, y genera.
3. La spec aparece **en streaming** (texto progresivo) y se valida al terminar (estructura de 6 secciones).
4. Se **guarda automáticamente** en Supabase y aparece en el historial.
5. El usuario la exporta (MD/PDF) o la edita inline.

### Camino feliz — backlog
1. Con una spec a la vista, el usuario genera el backlog.
2. Se transmite en streaming, se valida, se guarda ligado a la spec.
3. Exporta a GitHub/Notion/Jira/ClickUp.

### Flujos de error
| Situación | Qué hace el sistema |
|---|---|
| Idea vacía / demasiado larga | Validación con mensaje claro (límite de caracteres) |
| Fallo en la generación (cualquier error, no solo del SDK) | Señaliza vía `ERROR_MARKER` en el stream; el cliente muestra un mensaje localizado; el detalle se loguea server-side, nunca al browser |
| Pérdida de conexión durante el stream | El cliente detecta la interrupción y muestra error |
| Exceso de uso | Rate limiting devuelve 429 con `Retry-After` |
| Fallo de guardado/export | Mensaje claro; el contenido sigue disponible para reintentar/copiar |

---

## Sección 5 — Arquitectura

### Stack
| Capa | Tecnología | Rol |
|---|---|---|
| Frontend + Backend | Next.js 16 (App Router) + React 19 + Tailwind v4 | Páginas (Server/Client Components) y API Routes |
| IA | Anthropic SDK — Claude (Sonnet 4.6 / Opus 4.8) | Generación con streaming |
| Auth + DB | Supabase (Postgres + RLS + RPC) | Sesiones, historial por usuario, rate limiting, métricas |
| Deploy / CI | Vercel + GitHub Actions | `main` = Producción; PRs corren lint+test+build |

### Decisiones clave
- **API Routes delgadas**: la lógica vive en `lib/`. El `proxy.ts` (middleware) refresca la sesión y protege rutas.
- **Streaming end-to-end**: `ReadableStream` reenvía los deltas de Claude; el cliente acumula, detecta `ERROR_MARKER`, parsea y valida.
- **Persistencia en Supabase con RLS**: `spec_history` y `backlog_history` por usuario. Tablas sensibles (`rate_limits`, `generation_events`) sin acceso directo de cliente (función `SECURITY DEFINER` / service-role).
- **Modelo seleccionable y validado en server** (`lib/models.ts` + `resolveModel`): el cliente nunca puede pedir un modelo fuera de lista.
- **Prompt caching** (`cache_control` en el system prompt) para reducir costo en generaciones repetidas.
- **Secretos solo server-side**: `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS` nunca llegan al cliente.

### Datos (Supabase)
- `spec_history`, `backlog_history` — RLS por `auth.uid()`.
- `rate_limits` + función `check_rate_limit` (atómica, SECURITY DEFINER).
- `generation_events` — observabilidad; solo insert por usuario, lectura con service-role.

---

## Sección 6 — Requisitos no funcionales

### Rendimiento
- La spec empieza a aparecer en streaming a los pocos segundos; el streaming elimina la percepción de espera.
- Funcional en conexiones móviles estándar; UI responsive.

### Seguridad
- API keys y service-role exclusivamente en variables de entorno server-side.
- Todas las rutas sobre HTTPS (Vercel).
- **Rate limiting por usuario** (Supabase, consistente entre instancias serverless).
- **RLS** en todos los datos de usuario; tablas de operación cerradas al cliente.
- Entradas sanitizadas y tratadas como dato (`<user_idea>`) con reglas anti prompt-injection en el system prompt.

### Internacionalización
- Contenido en **en/es**, resuelto por la cookie `lang_pref` en el layout raíz. El **routing por locale está desactivado** (rutas planas; `proxy.ts` redirige prefijos `/en`,`/es`).

### Observabilidad
- Cada generación se registra (volumen, costo estimado, error rate, latencia, cache hit rate, modelo) en `generation_events`; dashboard admin en `/admin/metrics`.

### Fuera del alcance (pendiente / no construido)
| Fuera de alcance | Estado |
|---|---|
| Structured output vía tool-use | Pendiente (hoy se instruye JSON crudo) |
| Validación server-side + retry de la salida de Claude | Pendiente |
| Tests E2E del flujo crítico spec→backlog→export | Pendiente (solo smoke tests) |
| Routing i18n (`/en`, `/es`) | Desactivado a propósito |
| Colaboración en tiempo real, billing/suscripción, app nativa | Fuera de alcance |

---

## Specs de feature relacionadas
- `FeatureLogin.md` — auth con Supabase
- `FeatureHistorialdeSpecs.md` — historial en Supabase
- `FeatureHomePage.md` — landing pública + protección
- `FeatureStreaming.md` — streaming de la generación
- `FeatureExportarMarkdown.md`, `FeatureExportarPDF.md` — exportación de spec
- `FeatureBacklog.md` — generación y export de backlog
- `FeatureModelSelection.md` — selector de modelo
- `FeatureRateLimiting.md` — rate limiting por usuario
- `FeatureObservability.md` — métricas de generación + dashboard admin
