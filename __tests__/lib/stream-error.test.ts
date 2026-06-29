import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ERROR_MARKER, closeStreamWithError } from "@/lib/stream-error";

function makeController() {
  return {
    enqueue: vi.fn(),
    close: vi.fn(),
  } as unknown as ReadableStreamDefaultController & {
    enqueue: ReturnType<typeof vi.fn>;
    close: ReturnType<typeof vi.fn>;
  };
}

describe("closeStreamWithError", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enqueues the error marker and closes the stream", () => {
    const controller = makeController();
    const encoder = new TextEncoder();
    closeStreamWithError(controller, encoder, "ctx", new Error("boom"));

    expect(controller.enqueue).toHaveBeenCalledTimes(1);
    const sent = new TextDecoder().decode(controller.enqueue.mock.calls[0][0]);
    expect(sent).toBe(ERROR_MARKER);
    expect(controller.close).toHaveBeenCalledTimes(1);
  });

  it("logs the full error server-side for observability", () => {
    const controller = makeController();
    const err = new Error("upstream failed");
    closeStreamWithError(controller, new TextEncoder(), "generate-spec", err);
    expect(console.error).toHaveBeenCalledWith(
      "[generate-spec] stream error:",
      err,
    );
  });

  it("still closes when enqueue throws (client already disconnected)", () => {
    const controller = makeController();
    controller.enqueue.mockImplementation(() => {
      throw new Error("stream closed");
    });
    expect(() =>
      closeStreamWithError(controller, new TextEncoder(), "ctx", new Error("x")),
    ).not.toThrow();
    expect(controller.close).toHaveBeenCalledTimes(1);
  });

  it("does not throw when close throws", () => {
    const controller = makeController();
    controller.close.mockImplementation(() => {
      throw new Error("already closed");
    });
    expect(() =>
      closeStreamWithError(controller, new TextEncoder(), "ctx", new Error("x")),
    ).not.toThrow();
  });

  it("never leaks the error message into the stream payload", () => {
    const controller = makeController();
    closeStreamWithError(
      controller,
      new TextEncoder(),
      "ctx",
      new Error("secret internal detail"),
    );
    const sent = new TextDecoder().decode(controller.enqueue.mock.calls[0][0]);
    expect(sent).not.toContain("secret internal detail");
  });
});
