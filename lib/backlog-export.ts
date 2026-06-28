import type { Backlog, BacklogTask } from "@/lib/backlog-types";

function taskTypeLabel(type: BacklogTask["type"]): string {
  const labels: Record<BacklogTask["type"], string> = {
    frontend: "FE",
    backend: "BE",
    design: "DS",
    testing: "QA",
  };
  return labels[type] ?? type.toUpperCase();
}

export function formatForGitHub(backlog: Backlog): string {
  const lines: string[] = [];
  for (const epic of backlog.epics) {
    lines.push(`## [EPIC] ${epic.title}`);
    lines.push(`> ${epic.description}`);
    lines.push("");
    for (const story of epic.stories) {
      lines.push(`### ${story.title}`);
      lines.push("");
      lines.push("**Acceptance Criteria:**");
      for (const ac of story.acceptance_criteria) {
        lines.push(`- [ ] ${ac}`);
      }
      lines.push("");
      lines.push("**Technical Tasks:**");
      for (const task of story.tasks) {
        lines.push(`- [ ] [${taskTypeLabel(task.type)}] ${task.title}`);
      }
      lines.push("");
      lines.push("---");
      lines.push("");
    }
  }
  return lines.join("\n").trimEnd();
}

export function formatForNotion(backlog: Backlog): string {
  const lines: string[] = ["# Backlog", ""];
  for (const epic of backlog.epics) {
    lines.push(`## ${epic.title}`);
    lines.push(epic.description);
    lines.push("");
    for (const story of epic.stories) {
      lines.push(`### ${story.title}`);
      lines.push("");
      lines.push("**Acceptance Criteria**");
      for (const ac of story.acceptance_criteria) {
        lines.push(`- ${ac}`);
      }
      lines.push("");
      lines.push("**Technical Tasks**");
      for (const task of story.tasks) {
        lines.push(`- [${taskTypeLabel(task.type)}] ${task.title}`);
      }
      lines.push("");
    }
  }
  return lines.join("\n").trimEnd();
}

export function formatForClickUp(backlog: Backlog): string {
  const lines: string[] = [];
  for (const epic of backlog.epics) {
    lines.push(`# ${epic.title}`);
    lines.push(epic.description);
    lines.push("");
    for (const story of epic.stories) {
      lines.push(`## ${story.title}`);
      lines.push("");
      lines.push("Acceptance Criteria:");
      for (const ac of story.acceptance_criteria) {
        lines.push(`• ${ac}`);
      }
      lines.push("");
      lines.push("Tasks:");
      for (const task of story.tasks) {
        lines.push(`☐ ${task.title} (${task.type})`);
      }
      lines.push("");
    }
  }
  return lines.join("\n").trimEnd();
}

export function formatForJira(backlog: Backlog): string {
  const lines: string[] = [];
  for (const epic of backlog.epics) {
    lines.push(`EPIC: ${epic.title}`);
    lines.push(`  ${epic.description}`);
    lines.push("");
    for (const story of epic.stories) {
      lines.push(`  STORY: ${story.title}`);
      lines.push("  Acceptance Criteria:");
      for (const ac of story.acceptance_criteria) {
        lines.push(`    - ${ac}`);
      }
      lines.push("  Tasks:");
      for (const task of story.tasks) {
        lines.push(`    [${taskTypeLabel(task.type)}] ${task.title}`);
      }
      lines.push("");
    }
  }
  return lines.join("\n").trimEnd();
}
