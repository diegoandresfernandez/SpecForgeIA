"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Spec } from "@/lib/validate-spec";

export interface SpecEntryDB {
  id: string;
  user_id: string;
  project_name: string;
  created_at: string;
  spec_json: Spec;
}

function deriveProjectName(vision: string): string {
  const clean = vision.trim().replace(/\s+/g, " ");
  if (clean.length <= 60) return clean;
  return clean.slice(0, 60).trimEnd() + "…";
}

export async function saveSpecDB(spec: Spec): Promise<SpecEntryDB> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const projectName = deriveProjectName(spec.vision);

  const { data, error } = await supabase
    .from("spec_history")
    .insert({
      user_id: user.id,
      project_name: projectName,
      spec_json: spec,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function listSpecsDB(): Promise<SpecEntryDB[]> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("spec_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data || [];
}

export async function getSpecDB(id: string): Promise<SpecEntryDB | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("spec_history")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data || null;
}

export async function renameSpecDB(
  id: string,
  name: string,
): Promise<SpecEntryDB> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("spec_history")
    .update({ project_name: name })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateSpecDB(id: string, spec: Spec): Promise<SpecEntryDB> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("spec_history")
    .update({ spec_json: spec, project_name: deriveProjectName(spec.vision) })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteSpecDB(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { error } = await supabase
    .from("spec_history")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}
