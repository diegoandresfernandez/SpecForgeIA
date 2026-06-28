/**
 * Sentinel the streaming routes append to the response body when generation
 * fails. Clients detect it and show their own localized error message, so the
 * payload after the marker is intentionally empty — internal error details are
 * never sent to the browser.
 *
 * Single source of truth: both the API routes and the client readers import
 * this, so the marker can never drift out of sync (which would make failures
 * silent on the client).
 */
export const ERROR_MARKER = "\n\n__ERROR__:";

/**
 * Notifies the streaming client of a fatal generation error and closes the
 * stream. Logs the full error server-side for observability. Used for ALL
 * errors — not just Anthropic SDK errors — so an unexpected failure can never
 * close the stream silently without the client being told.
 */
export function closeStreamWithError(
  controller: ReadableStreamDefaultController,
  encoder: TextEncoder,
  context: string,
  error: unknown,
): void {
  console.error(`[${context}] stream error:`, error);

  try {
    controller.enqueue(encoder.encode(ERROR_MARKER));
  } catch {
    // Stream already closed (e.g. the client disconnected) — nothing to send.
  }

  try {
    controller.close();
  } catch {
    // Controller already closed.
  }
}
