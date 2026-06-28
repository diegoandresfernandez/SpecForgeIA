import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SpecForm from "@/components/SpecForm";
import { renderWithI18n, getMessages } from "../../test/helpers/i18n-wrapper";

const t = getMessages("en");

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SpecForm", () => {
  it("renders the description textarea", () => {
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("submit button is disabled when textarea is empty", () => {
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    const btn = screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") });
    expect(btn).toBeDisabled();
  });

  it("submit button is enabled when textarea has content", async () => {
    const user = userEvent.setup();
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    await user.type(screen.getByRole("textbox"), "My great app idea");
    const btn = screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") });
    expect(btn).toBeEnabled();
  });

  it("calls fetch with POST and the description on submit", async () => {
    const user = userEvent.setup();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Server error" }),
    });
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    await user.type(screen.getByRole("textbox"), "My great app idea");
    await user.click(screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") }));
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/generate-spec",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ description: "My great app idea" }),
      }),
    );
  });

  it("shows loading text while fetch is in flight", async () => {
    const user = userEvent.setup();
    let resolve: (v: unknown) => void;
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(
      () => new Promise((r) => { resolve = r; }),
    );
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    await user.type(screen.getByRole("textbox"), "My great app idea");
    await user.click(screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: new RegExp(t.specForm.submitting, "i") }),
      ).toBeDisabled(),
    );
    // Clean up the pending promise
    resolve!({ ok: false, json: async () => ({ error: "x" }) });
  });

  it("shows an error message when fetch returns a non-ok response", async () => {
    const user = userEvent.setup();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Rate limited" }),
    });
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    await user.type(screen.getByRole("textbox"), "My app idea");
    await user.click(screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") }));
    await waitFor(() => expect(screen.getByText("Rate limited")).toBeInTheDocument());
  });

  it("shows a fallback error when fetch response has no error field", async () => {
    const user = userEvent.setup();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });
    renderWithI18n(<SpecForm onResult={vi.fn()} />);
    await user.type(screen.getByRole("textbox"), "My app idea");
    await user.click(screen.getByRole("button", { name: new RegExp(t.specForm.submit, "i") }));
    await waitFor(() =>
      expect(screen.getByText(t.specForm.errorUnexpected)).toBeInTheDocument(),
    );
  });
});
