import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock @/lib/supabase/server so next/headers is never imported
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  saveSpecDB,
  listSpecsDB,
  getSpecDB,
  renameSpecDB,
  updateSpecDB,
  deleteSpecDB,
} from "@/lib/spec-history-db";
import type { Spec } from "@/lib/validate-spec";
import type { SpecEntryDB } from "@/lib/spec-history-db";

const MOCK_USER = { id: "user-123" };

const SAMPLE_SPEC: Spec = {
  vision: "A platform for X.",
  users: "Entrepreneurs who need Y.",
  features: ["El usuario puede a", "El sistema permite b", "El usuario puede c", "El sistema permite d", "El usuario puede e"],
  flows: [
    { name: "Flow A", steps: ["Step 1"], error_path: "Error A" },
    { name: "Flow B", steps: ["Step 1"], error_path: "Error B" },
    { name: "Flow C", steps: ["Step 1"], error_path: "Error C" },
  ],
  architecture: "Next.js with Supabase.",
  requirements: "Must be fast.",
};

const MOCK_ENTRY: SpecEntryDB = {
  id: "entry-abc",
  user_id: "user-123",
  project_name: "A platform for X.",
  spec_json: SAMPLE_SPEC,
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

describe("saveSpecDB", () => {
  it("returns a SpecEntryDB on success", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: MOCK_ENTRY, error: null }),
    );
    const result = await saveSpecDB(SAMPLE_SPEC);
    expect(result.id).toBe("entry-abc");
    expect(result.project_name).toBe("A platform for X.");
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(saveSpecDB(SAMPLE_SPEC)).rejects.toThrow("User not authenticated");
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "DB insert failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(saveSpecDB(SAMPLE_SPEC)).rejects.toMatchObject({ message: "DB insert failed" });
  });
});

describe("listSpecsDB", () => {
  it("returns an array of SpecEntryDB on success", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: [MOCK_ENTRY], error: null }),
    );
    const result = await listSpecsDB();
    expect(Array.isArray(result)).toBe(true);
    expect(result[0].id).toBe("entry-abc");
  });

  it("returns empty array when data is null", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: null, error: null }),
    );
    const result = await listSpecsDB();
    expect(result).toEqual([]);
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(listSpecsDB()).rejects.toThrow("User not authenticated");
  });
});

describe("getSpecDB", () => {
  it("returns SpecEntryDB when found", async () => {
    const builder = makeQueryBuilder({ data: MOCK_ENTRY, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await getSpecDB("entry-abc");
    expect(result?.id).toBe("entry-abc");
  });

  it("returns null when Supabase responds with PGRST116 (not found)", async () => {
    const builder = makeQueryBuilder({ data: null, error: { code: "PGRST116", message: "row not found" } });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await getSpecDB("entry-abc");
    expect(result).toBeNull();
  });

  it("throws when Supabase returns a non-PGRST116 error", async () => {
    const dbError = { code: "OTHER", message: "DB error" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(getSpecDB("entry-abc")).rejects.toMatchObject({ message: "DB error" });
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(getSpecDB("entry-abc")).rejects.toThrow("User not authenticated");
  });
});

describe("renameSpecDB", () => {
  it("returns updated entry on success", async () => {
    const renamed = { ...MOCK_ENTRY, project_name: "New Name" };
    const builder = makeQueryBuilder({ data: renamed, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await renameSpecDB("entry-abc", "New Name");
    expect(result.project_name).toBe("New Name");
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(renameSpecDB("entry-abc", "New Name")).rejects.toThrow("User not authenticated");
  });
});

describe("updateSpecDB", () => {
  it("returns updated SpecEntryDB on success", async () => {
    const updated = { ...MOCK_ENTRY, spec_json: SAMPLE_SPEC };
    const builder = makeQueryBuilder({ data: updated, error: null });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    const result = await updateSpecDB("entry-abc", SAMPLE_SPEC);
    expect(result.id).toBe("entry-abc");
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(updateSpecDB("entry-abc", SAMPLE_SPEC)).rejects.toThrow("User not authenticated");
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Update failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(updateSpecDB("entry-abc", SAMPLE_SPEC)).rejects.toMatchObject({
      message: "Update failed",
    });
  });
});

describe("deleteSpecDB", () => {
  it("resolves without error on success", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase({ data: null, error: null }),
    );
    await expect(deleteSpecDB("entry-abc")).resolves.toBeUndefined();
  });

  it("throws when user is not authenticated", async () => {
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(deleteSpecDB("entry-abc")).rejects.toThrow("User not authenticated");
  });

  it("throws when Supabase returns an error", async () => {
    const dbError = { message: "Delete failed" };
    const builder = makeQueryBuilder({ data: null, error: dbError });
    const supabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: MOCK_USER } }) },
      from: vi.fn().mockReturnValue(builder),
    };
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(supabase);
    await expect(deleteSpecDB("entry-abc")).rejects.toMatchObject({ message: "Delete failed" });
  });
});
