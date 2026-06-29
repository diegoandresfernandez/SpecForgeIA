import { describe, it, expect } from "vitest";
import { validateSpecStructure } from "@/lib/validate-spec";

const VALID_SPEC = {
  vision: "A platform that does X.",
  users: "Entrepreneurs who need Y.",
  features: [
    "El usuario puede login",
    "El sistema permite export",
    "El usuario puede edit",
    "El sistema permite share",
    "El usuario puede delete",
  ],
  flows: [
    { name: "Onboarding", steps: ["Step 1", "Step 2"], error_path: "Redirect to error page" },
    { name: "Generation", steps: ["Step 1", "Step 2"], error_path: "Show error message" },
    { name: "Export", steps: ["Step 1"], error_path: "Download fails" },
  ],
  architecture: "Next.js frontend with Supabase backend.",
  requirements: "Must support 1000 concurrent users.",
};

describe("validateSpecStructure", () => {
  it("accepts a fully valid spec", () => {
    expect(validateSpecStructure(VALID_SPEC)).toBe(true);
  });

  it("rejects null input", () => {
    expect(validateSpecStructure(null)).toBe(false);
  });

  it("rejects array input", () => {
    expect(validateSpecStructure([])).toBe(false);
  });

  it("rejects a string input", () => {
    expect(validateSpecStructure("string")).toBe(false);
  });

  it("rejects when vision is empty string", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, vision: "" })).toBe(false);
  });

  it("rejects when users is empty string", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, users: "" })).toBe(false);
  });

  it("rejects when architecture is empty string", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, architecture: "" })).toBe(false);
  });

  it("rejects when requirements is empty string", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, requirements: "" })).toBe(false);
  });

  it("rejects when features has fewer than 5 items", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, features: ["a", "b", "c", "d"] })).toBe(false);
  });

  it("rejects when features has more than 8 items", () => {
    const tooMany = Array.from({ length: 9 }, (_, i) => `feature ${i}`);
    expect(validateSpecStructure({ ...VALID_SPEC, features: tooMany })).toBe(false);
  });

  it("rejects when flows has fewer than 3 items", () => {
    expect(validateSpecStructure({ ...VALID_SPEC, flows: [VALID_SPEC.flows[0], VALID_SPEC.flows[1]] })).toBe(false);
  });

  it("rejects when flows has more than 5 items", () => {
    const flow = { name: "F", steps: ["s"], error_path: "e" };
    expect(validateSpecStructure({ ...VALID_SPEC, flows: [flow, flow, flow, flow, flow, flow] })).toBe(false);
  });

  it("rejects a flow missing error_path", () => {
    const badFlow = { name: "F", steps: ["s"] };
    expect(
      validateSpecStructure({ ...VALID_SPEC, flows: [badFlow, badFlow, badFlow] }),
    ).toBe(false);
  });

  it("rejects a flow where steps is not an array", () => {
    const badFlow = { name: "F", steps: "not array", error_path: "e" };
    expect(
      validateSpecStructure({ ...VALID_SPEC, flows: [badFlow, badFlow, badFlow] }),
    ).toBe(false);
  });

  it("rejects when required key is missing", () => {
    const { vision: _v, ...withoutVision } = VALID_SPEC;
    expect(validateSpecStructure(withoutVision)).toBe(false);
  });
});
