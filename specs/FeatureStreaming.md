# Streaming de respuesta — Mini-Spec

---

**Qué hace**

La API route cambia a modo streaming con `stream: true` del SDK de Anthropic y devuelve un `ReadableStream` al frontend via `StreamingTextResponse` (o `Response` con `TransformStream`). El frontend consume el stream token a token con `fetch` + `response.body.getReader()` y actualiza el estado del componente en cada chunk, mostrando el texto de forma progresiva mientras Claude lo genera.

---

**Por qué**

El usuario espera 10-15 segundos sin feedback visual. El problema no es la latencia real — es la percepción de inactividad. Mostrar texto apareciendo progresivamente elimina esa percepción y hace la app sentirse más responsiva sin cambiar el tiempo real de generación.

---

**Criterios de aceptación**

- [ ] Las API routes (`app/api/generate-spec/route.ts` y `app/api/generate-backlog/route.ts`) usan `anthropic.messages.stream()` y devuelven un `ReadableStream` con content-type `text/plain`
- [ ] El frontend inicia el fetch antes de tener la respuesta completa y actualiza el estado con cada chunk recibido (`useState` con string acumulado)
- [ ] El texto se renderiza progresivamente en el UI — el usuario ve tokens aparecer en tiempo real
- [ ] Al finalizar el stream, el string acumulado es JSON válido parseable (`JSON.parse()` exitoso)
- [ ] Si el parse falla al finalizar, se muestra un error claro al usuario (no silencioso)
- [ ] El botón "Exportar Markdown" opera sobre el JSON ya parseado — no se activa hasta que el stream termina y el parse es exitoso
- [ ] El botón "Exportar PDF" igual: deshabilitado durante streaming, habilitado solo tras parse exitoso
- [ ] El botón "Generar spec" muestra estado de carga/deshabilitado durante el streaming
- [ ] Si el stream se interrumpe (red caída), el error se captura y se muestra al usuario
- [ ] Cualquier error de generación (no solo del SDK de Anthropic) se señaliza al cliente vía `ERROR_MARKER` y se cierra el stream con `closeStreamWithError` (`lib/stream-error.ts`); el detalle se loguea server-side, nunca se envía al browser

---

**Manejo de errores (implementado)**

El `catch` del stream llama `closeStreamWithError(controller, encoder, context, error)`, que emite `ERROR_MARKER` (constante única compartida server↔cliente) con payload vacío y cierra. El cliente detecta el marcador y muestra su mensaje localizado. Así ningún error cierra el stream "en silencio".

---

**No incluye**

- Cambios al prompt o a la estructura del JSON generado
- Server-Sent Events (SSE) ni WebSockets — basta con streaming via `fetch` nativo
- Animaciones o efectos visuales más allá del texto apareciendo progresivamente
- Cancelación del stream por parte del usuario
- Retry automático en caso de error

> Nota: el output **sí se persiste** (Supabase, ver `FeatureHistorialdeSpecs.md`); se guarda tras el parse exitoso, no durante el stream.
