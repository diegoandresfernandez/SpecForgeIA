# Feature: Selección de modelo + prompt caching

## Qué hace

Permite al usuario elegir el modelo de Claude para generar (Sonnet 4.6 rápido por defecto, u Opus 4.8 más capaz), validando la elección en el servidor contra una whitelist. Además, el system prompt fijo se envía con **prompt caching** para reducir el costo en tokens de generaciones repetidas.

---

## Por qué

- Distintas ideas justifican distinto costo/calidad: Sonnet para la mayoría, Opus para specs complejas.
- El system prompt es largo y fijo → cachearlo recorta tokens de entrada en cada llamada.

---

## Whitelist — `lib/models.ts`

```ts
SPEC_MODELS = [
  { id: "claude-sonnet-4-6", label: "Sonnet 4.6", tier: "fast" },
  { id: "claude-opus-4-8",   label: "Opus 4.8",   tier: "powerful" },
]
DEFAULT_MODEL = "claude-sonnet-4-6"
resolveModel(input): SpecModelId   // devuelve el modelo si está en la whitelist, si no el default
```

---

## Flujo

1. `SpecForm` muestra un `<select>` con los modelos (label + tier traducido).
2. El modelo elegido se envía en el body del `POST` a las rutas de generación.
3. La route llama `resolveModel(body.model)` → un cliente **nunca** puede forzar un modelo fuera de lista o más caro.

---

## Prompt caching

El system prompt se envía como bloque con `cache_control: { type: "ephemeral" }`. Como varía por locale (en/es), hay una entrada de cache por idioma; igual reduce el costo en llamadas repetidas. El cache hit rate se observa en `/admin/metrics` (ver `FeatureObservability.md`).

---

## Criterios de aceptación

- [ ] El selector de modelo aparece en `SpecForm` con los modelos de la whitelist
- [ ] El modelo viaja en el body y se valida con `resolveModel` en el server
- [ ] Un modelo no listado cae al default (no se rechaza la request, se degrada)
- [ ] El system prompt lleva `cache_control` en ambas rutas de generación

---

## No incluye

- Selección de modelo para el backlog en la UI (la route lo acepta, pero usa el default; follow-up posible)
- Modelos fuera de la whitelist o configuración de parámetros (temperatura, etc.)
