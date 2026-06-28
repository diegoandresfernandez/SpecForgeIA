/**
 * Whitelist of Claude models the user may pick for generation.
 *
 * Keeping this server-validated (via `resolveModel`) means a client cannot make
 * the API call an arbitrary or more expensive model than what we offer.
 */
export const SPEC_MODELS = [
  { id: "claude-sonnet-4-6", label: "Sonnet 4.6", tier: "fast" },
  { id: "claude-opus-4-8", label: "Opus 4.8", tier: "powerful" },
] as const;

export type SpecModelId = (typeof SPEC_MODELS)[number]["id"];
export type SpecModelTier = (typeof SPEC_MODELS)[number]["tier"];

export const DEFAULT_MODEL: SpecModelId = "claude-sonnet-4-6";

export const SPEC_MODEL_IDS: SpecModelId[] = SPEC_MODELS.map((m) => m.id);

/** Returns the requested model if it is in the whitelist, otherwise the default. */
export function resolveModel(input: unknown): SpecModelId {
  return typeof input === "string" &&
    (SPEC_MODEL_IDS as string[]).includes(input)
    ? (input as SpecModelId)
    : DEFAULT_MODEL;
}
