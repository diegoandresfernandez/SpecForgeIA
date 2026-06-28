import type { SupabaseClient } from "@supabase/supabase-js";

const WINDOW_SECONDS = 60; // 1 minute
const MAX_REQUESTS = 5;

export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number; // seconds until the window resets
}

/**
 * Persistent, per-key rate limiter backed by Supabase.
 *
 * Counting happens inside the `check_rate_limit` Postgres function (atomic,
 * SECURITY DEFINER), so the limit is consistent across serverless instances —
 * unlike an in-memory store, which resets on cold start and is per-instance.
 *
 * Routes pass the authenticated `user.id` as the key so the quota is per user.
 *
 * Fails open: if the database call errors, the request is allowed. Rate
 * limiting is a guard, not a critical path, so a transient DB issue should not
 * break spec/backlog generation for everyone.
 */
export async function checkRateLimit(
  supabase: SupabaseClient,
  key: string,
): Promise<RateLimitResult> {
  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key: key,
    p_max: MAX_REQUESTS,
    p_window_seconds: WINDOW_SECONDS,
  });

  if (error) {
    console.error("Rate limiter DB error, failing open:", error.message);
    return { allowed: true, retryAfter: 0 };
  }

  const row = Array.isArray(data) ? data[0] : data;

  return {
    allowed: row?.allowed ?? true,
    retryAfter: row?.retry_after ?? 0,
  };
}

/**
 * Extracts the client IP from proxy headers. Retained as a fallback identifier
 * for unauthenticated contexts; authenticated routes key on `user.id` instead.
 */
export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}
