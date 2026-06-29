import { describe, it, expect } from "vitest";
import { isValidBacklog } from "@/lib/backlog-types";

const VALID_BACKLOG = {
  epics: [
    {
      title: "Authentication",
      description: "User login and registration flows.",
      stories: [
        {
          title: "As a user, I want to sign in so that I can access the app",
          acceptance_criteria: ["Login form shows", "Credentials validated"],
          tasks: [
            { title: "Build login form", type: "frontend" },
            { title: "Create auth endpoint", type: "backend" },
          ],
        },
      ],
    },
  ],
};

describe("isValidBacklog", () => {
  it("accepts a valid backlog", () => {
    expect(isValidBacklog(VALID_BACKLOG)).toBe(true);
  });

  it("rejects null", () => {
    expect(isValidBacklog(null)).toBe(false);
  });

  it("rejects non-object", () => {
    expect(isValidBacklog("string")).toBe(false);
  });

  it("rejects when epics is empty array", () => {
    expect(isValidBacklog({ epics: [] })).toBe(false);
  });

  it("rejects when epic has empty title", () => {
    const bad = {
      epics: [{ ...VALID_BACKLOG.epics[0], title: "" }],
    };
    expect(isValidBacklog(bad)).toBe(false);
  });

  it("rejects when stories is empty array", () => {
    const bad = {
      epics: [{ ...VALID_BACKLOG.epics[0], stories: [] }],
    };
    expect(isValidBacklog(bad)).toBe(false);
  });

  it("rejects when story is missing acceptance_criteria", () => {
    const bad = {
      epics: [
        {
          ...VALID_BACKLOG.epics[0],
          stories: [{ title: "story", tasks: [] }],
        },
      ],
    };
    expect(isValidBacklog(bad)).toBe(false);
  });

  it("rejects when story is missing tasks", () => {
    const bad = {
      epics: [
        {
          ...VALID_BACKLOG.epics[0],
          stories: [{ title: "story", acceptance_criteria: [] }],
        },
      ],
    };
    expect(isValidBacklog(bad)).toBe(false);
  });

  it("accepts a task even with an unusual type string (no type enum check)", () => {
    const withUnknownType = {
      epics: [
        {
          ...VALID_BACKLOG.epics[0],
          stories: [
            {
              ...VALID_BACKLOG.epics[0].stories[0],
              tasks: [{ title: "task", type: "other" }],
            },
          ],
        },
      ],
    };
    // isValidBacklog only checks typeof type === 'string', not enum membership
    expect(isValidBacklog(withUnknownType)).toBe(true);
  });
});
