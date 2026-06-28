export interface BacklogTask {
  title: string;
  type: "frontend" | "backend" | "design" | "testing";
}

export interface BacklogStory {
  title: string;
  acceptance_criteria: string[];
  tasks: BacklogTask[];
}

export interface BacklogEpic {
  title: string;
  description: string;
  stories: BacklogStory[];
}

export interface Backlog {
  epics: BacklogEpic[];
}

export interface BacklogEntryDB {
  id: string;
  user_id: string;
  spec_id: string | null;
  backlog_json: Backlog;
  created_at: string;
}

export function isValidBacklog(obj: unknown): obj is Backlog {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) return false;
  const record = obj as Record<string, unknown>;
  if (!Array.isArray(record.epics) || record.epics.length < 1) return false;
  return (record.epics as unknown[]).every((epic) => {
    if (typeof epic !== "object" || epic === null) return false;
    const e = epic as Record<string, unknown>;
    if (typeof e.title !== "string" || e.title.trim() === "") return false;
    if (typeof e.description !== "string") return false;
    if (!Array.isArray(e.stories) || e.stories.length < 1) return false;
    return (e.stories as unknown[]).every((story) => {
      if (typeof story !== "object" || story === null) return false;
      const s = story as Record<string, unknown>;
      if (typeof s.title !== "string" || s.title.trim() === "") return false;
      if (!Array.isArray(s.acceptance_criteria)) return false;
      if (!Array.isArray(s.tasks)) return false;
      return (s.tasks as unknown[]).every((task) => {
        if (typeof task !== "object" || task === null) return false;
        const tk = task as Record<string, unknown>;
        return typeof tk.title === "string" && typeof tk.type === "string";
      });
    });
  });
}
