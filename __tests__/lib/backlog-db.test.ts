import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  saveBacklogDB,
  getBacklogBySpecIdDB,
  updateBacklogDB,
  deleteBacklogDB,
} from "@/lib/backlog-db";
import type { Backlog, BacklogEntryDB } from "@/lib/backlog-types";

const MOCK_USER = { id: "user-123" };

const SAMPLE_BACKLOG: Backlog = {
  epics: [
    {
      title: "Auth",
      description: "Login flows.",
      stories: [
        {
          title: "As a user, I want to sign in",
          acceptance_criteria: ["Login works"],
          tasks: [{ title: "Build form", type: "frontend" }],
        },
      ],
    },
  ],
};

const MOCK_ENTRY: BacklogEntryDB = {
  id: "bl-123",
  user_id: "user-123",
  spec_id: "spec-abc",
  backlog_json: SAMPLE_BACKLOG,
  created_at: new Date().toISOString(),
};

function makeQueryBuilder(resolveWith: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = {
    then: (
      resolve: (v: unknown) => unknown,
      reject?: (e: unknown) => unknown,
    ) => Promise.resolve(resolveWith).then(resolve, reject),
    single: vi.fn().mockResolvedValue(resolveWith),
    maybeSingle: vi.fn().mockResolvedValue(resolveWith),
  };
  for (const method of ["insert", "select", "update", "delete", "eq", "order", "limit"]) {
    builder[method] = vi.fn().mockReturnValue(builder);
  }
  return builder;
}

function makeMockSupabase(queryResult: { data: unknown; error: unknown }) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }),
    },
    from: vi.fn().mockReturnValue(makeQueryBuilder(queryResult)),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("saveBacklogDB", () => {
  it("returns a BacklogEntryDB on success", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: MOCK_ENTRY, error: null }),
    );
    const result = await saveBacklogDB("spec-abc", SAMPLE_BACKLOG);
    expect(result.id).toBe("bl-123");
    expect(result.spec_id).toBe("spec-abc");
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(saveBacklogDB("spec-abc", SAMPLE_BACKLOG)).rejects.toThrow(
      "User not authenticated",
    );
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Insert failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(saveBacklogDB("spec-abc", SAMPLE_BACKLOG)).rejects.toMatchObject({
      message: "Insert failed",
    });
  });
});

describe("getBacklogBySpecIdDB", () => {
  it("returns BacklogEntryDB when found", async () => {
    const builder = makeQueryBuilder({ data: MOCK_ENTRY, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await getBacklogBySpecIdDB("spec-abc");
    expect(result?.id).toBe("bl-123");
  });

  it("returns null when not found", async () => {
    const builder = makeQueryBuilder({ data: null, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await getBacklogBySpecIdDB("spec-abc");
    expect(result).toBeNull();
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(getBacklogBySpecIdDB("spec-abc")).rejects.toThrow("User not authenticated");
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Query failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(getBacklogBySpecIdDB("spec-abc")).rejects.toMatchObject({ message: "Query failed" });
  });
});

describe("updateBacklogDB", () => {
  it("returns updated BacklogEntryDB on success", async () => {
    const updated = { ...MOCK_ENTRY, backlog_json: SAMPLE_BACKLOG };
    const builder = makeQueryBuilder({ data: updated, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await updateBacklogDB("bl-123", SAMPLE_BACKLOG);
    expect(result.id).toBe("bl-123");
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(updateBacklogDB("bl-123", SAMPLE_BACKLOG)).rejects.toThrow(
      "User not authenticated",
    );
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Update failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(updateBacklogDB("bl-123", SAMPLE_BACKLOG)).rejects.toMatchObject({
      message: "Update failed",
    });
  });
});

describe("deleteBacklogDB", () => {
  it("resolves without error on success", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: null, error: null }),
    );
    await expect(deleteBacklogDB("bl-123")).resolves.toBeUndefined();
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(deleteBacklogDB("bl-123")).rejects.toThrow("User not authenticated");
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Delete failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(deleteBacklogDB("bl-123")).rejects.toMatchObject({ message: "Delete failed" });
  });
});
