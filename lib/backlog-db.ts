"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Backlog, BacklogEntryDB } from "@/lib/backlog-types";

export async function saveBacklogDB(
  specId: string | null,
  backlog: Backlog,
): Promise<BacklogEntryDB> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("backlog_history")
    .insert({
      user_id: user.id,
      spec_id: specId,
      backlog_json: backlog,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getBacklogBySpecIdDB(
  specId: string,
): Promise<BacklogEntryDB | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("backlog_history")
    .select("*")
    .eq("spec_id", specId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateBacklogDB(id: string, backlog: Backlog): Promise<BacklogEntryDB> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("backlog_history")
    .update({ backlog_json: backlog })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteBacklogDB(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { error } = await supabase
    .from("backlog_history")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}
