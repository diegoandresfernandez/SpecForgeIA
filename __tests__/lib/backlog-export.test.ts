import { describe, it, expect } from "vitest";
import {
  formatForGitHub,
  formatForNotion,
  formatForClickUp,
  formatForJira,
} from "@/lib/backlog-export";
import type { Backlog } from "@/lib/backlog-types";

const SAMPLE_BACKLOG: Backlog = {
  epics: [
    {
      title: "User Authentication",
      description: "Handles login and registration.",
      stories: [
        {
          title: "As a user, I want to sign in so that I can access my data",
          acceptance_criteria: ["Email field visible", "Password field visible"],
          tasks: [
            { title: "Build sign-in form", type: "frontend" },
            { title: "Create /auth/login endpoint", type: "backend" },
            { title: "Write integration tests", type: "testing" },
          ],
        },
      ],
    },
  ],
};

describe("formatForGitHub", () => {
  it("includes the epic title with EPIC prefix", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("[EPIC] User Authentication");
  });

  it("includes the story title as a heading", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("As a user, I want to sign in");
  });

  it("includes acceptance criteria as checkboxes", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("- [ ] Email field visible");
  });

  it("labels frontend tasks as FE", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("[FE] Build sign-in form");
  });

  it("labels backend tasks as BE", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("[BE] Create /auth/login endpoint");
  });

  it("labels testing tasks as QA", () => {
    const result = formatForGitHub(SAMPLE_BACKLOG);
    expect(result).toContain("[QA] Write integration tests");
  });
});

describe("formatForNotion", () => {
  it("starts with # Backlog heading", () => {
    const result = formatForNotion(SAMPLE_BACKLOG);
    expect(result).toMatch(/^# Backlog/);
  });

  it("includes the epic title as an h2", () => {
    const result = formatForNotion(SAMPLE_BACKLOG);
    expect(result).toContain("## User Authentication");
  });

  it("includes the story title as an h3", () => {
    const result = formatForNotion(SAMPLE_BACKLOG);
    expect(result).toContain("### As a user, I want to sign in");
  });

  it("includes task type label", () => {
    const result = formatForNotion(SAMPLE_BACKLOG);
    expect(result).toContain("[FE]");
  });
});

describe("formatForClickUp", () => {
  it("includes the epic title as an h1", () => {
    const result = formatForClickUp(SAMPLE_BACKLOG);
    expect(result).toContain("# User Authentication");
  });

  it("includes the story as h2", () => {
    const result = formatForClickUp(SAMPLE_BACKLOG);
    expect(result).toContain("## As a user, I want to sign in");
  });

  it("uses bullet character for criteria", () => {
    const result = formatForClickUp(SAMPLE_BACKLOG);
    expect(result).toContain("• Email field visible");
  });

  it("includes task type in parentheses", () => {
    const result = formatForClickUp(SAMPLE_BACKLOG);
    expect(result).toContain("(frontend)");
  });
});

describe("formatForJira", () => {
  it("includes EPIC prefix", () => {
    const result = formatForJira(SAMPLE_BACKLOG);
    expect(result).toContain("EPIC: User Authentication");
  });

  it("includes STORY prefix", () => {
    const result = formatForJira(SAMPLE_BACKLOG);
    expect(result).toContain("STORY: As a user, I want to sign in");
  });

  it("labels design tasks as DS", () => {
    const backlogWithDesign: Backlog = {
      epics: [
        {
          ...SAMPLE_BACKLOG.epics[0],
          stories: [
            {
              ...SAMPLE_BACKLOG.epics[0].stories[0],
              tasks: [{ title: "Create mockups", type: "design" }],
            },
          ],
        },
      ],
    };
    const result = formatForJira(backlogWithDesign);
    expect(result).toContain("[DS] Create mockups");
  });
});
