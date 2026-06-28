import { describe, it, expect } from "vitest";
import {
  resolveModel,
  DEFAULT_MODEL,
  SPEC_MODEL_IDS,
} from "@/lib/models";

describe("resolveModel", () => {
  it("returns a whitelisted model id unchanged", () => {
    expect(resolveModel("claude-opus-4-8")).toBe("claude-opus-4-8");
  });

  it("returns every whitelisted id unchanged", () => {
    for (const id of SPEC_MODEL_IDS) {
      expect(resolveModel(id)).toBe(id);
    }
  });

  it("falls back to the default for an unknown model", () => {
    expect(resolveModel("gpt-4o")).toBe(DEFAULT_MODEL);
  });

  it("falls back to the default for non-string input", () => {
    expect(resolveModel(undefined)).toBe(DEFAULT_MODEL);
    expect(resolveModel(null)).toBe(DEFAULT_MODEL);
    expect(resolveModel(42)).toBe(DEFAULT_MODEL);
    expect(resolveModel({})).toBe(DEFAULT_MODEL);
  });
});
