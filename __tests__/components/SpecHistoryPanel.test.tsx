import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SpecHistoryPanel from "@/components/SpecHistoryPanel";
import { renderWithI18n, getMessages } from "../../test/helpers/i18n-wrapper";
import type { SpecEntryDB } from "@/lib/spec-history-db";

vi.mock("@/lib/spec-history-db", () => ({
  listSpecsDB: vi.fn(),
  deleteSpecDB: vi.fn(),
}));

import { listSpecsDB, deleteSpecDB } from "@/lib/spec-history-db";

const t = getMessages("en");

const MOCK_ENTRY: SpecEntryDB = {
  id: "entry-1",
  user_id: "user-123",
  project_name: "My Awesome App",
  spec_json: {
    vision: "v",
    users: "u",
    features: ["a", "b", "c", "d", "e"],
    flows: [
      { name: "f1", steps: ["s"], error_path: "e" },
      { name: "f2", steps: ["s"], error_path: "e" },
      { name: "f3", steps: ["s"], error_path: "e" },
    ],
    architecture: "a",
    requirements: "r",
  },
  created_at: new Date().toISOString(),
};

const DEFAULT_PROPS = {
  currentId: null,
  refreshKey: 0,
  onSelect: vi.fn(),
  onDelete: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SpecHistoryPanel", () => {
  it("shows the panel title when open", async () => {
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await waitFor(() =>
      expect(screen.getByText(t.history.title)).toBeInTheDocument(),
    );
  });

  it("shows loading indicator while fetching", async () => {
    (listSpecsDB as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise(() => {}),
    );
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await waitFor(() =>
      expect(screen.getByText(t.history.loading)).toBeInTheDocument(),
    );
  });

  it("renders entry names after list resolves", async () => {
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([MOCK_ENTRY]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
  });

  it("shows empty-state message when there are no entries", async () => {
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    // The empty text is inside a <p> that also contains a <br/> and a second
    // line, so the element's full text content won't equal the key alone.
    await waitFor(() =>
      expect(screen.getByText(new RegExp(t.history.empty))).toBeInTheDocument(),
    );
  });

  it("calls onSelect with the entry when an item is clicked", async () => {
    const user = userEvent.setup();
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([MOCK_ENTRY]);
    const onSelect = vi.fn();
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} onSelect={onSelect} />);
    await screen.findByText("My Awesome App");
    await user.click(screen.getByText("My Awesome App"));
    expect(onSelect).toHaveBeenCalledWith(MOCK_ENTRY);
  });

  it("calls deleteSpecDB and onDelete when delete button is clicked", async () => {
    const user = userEvent.setup();
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([MOCK_ENTRY]);
    (deleteSpecDB as ReturnType<typeof vi.fn>).mockResolvedValue(undefined);
    const onDelete = vi.fn();
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} onDelete={onDelete} />);
    await screen.findByText("My Awesome App");
    const deleteBtn = screen.getAllByRole("button", { name: t.history.delete })[0];
    await user.click(deleteBtn);
    expect(deleteSpecDB).toHaveBeenCalledWith("entry-1");
    expect(onDelete).toHaveBeenCalledWith("entry-1");
  });

  it("removes the entry from the list after deletion", async () => {
    const user = userEvent.setup();
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([MOCK_ENTRY]);
    (deleteSpecDB as ReturnType<typeof vi.fn>).mockResolvedValue(undefined);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
    const deleteBtn = screen.getAllByRole("button", { name: t.history.delete })[0];
    await user.click(deleteBtn);
    await waitFor(() =>
      expect(screen.queryByText("My Awesome App")).not.toBeInTheDocument(),
    );
  });

  it("shows an error message when listSpecsDB rejects", async () => {
    (listSpecsDB as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("Network error"),
    );
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await waitFor(() =>
      expect(screen.getByText("Network error")).toBeInTheDocument(),
    );
  });

  it("shows delete error message when deleteSpecDB throws", async () => {
    const user = userEvent.setup();
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([MOCK_ENTRY]);
    (deleteSpecDB as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("Delete network error"),
    );
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
    const deleteBtn = screen.getAllByRole("button", { name: t.history.delete })[0];
    await user.click(deleteBtn);
    await waitFor(() =>
      expect(screen.getByText("Delete network error")).toBeInTheDocument(),
    );
  });

  it("collapses the panel when the toggle button is clicked", async () => {
    const user = userEvent.setup();
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    // Panel is open by default — title is visible
    await waitFor(() =>
      expect(screen.getByText(t.history.title)).toBeInTheDocument(),
    );
    const toggleBtn = screen.getByRole("button", {
      name: new RegExp(t.history.collapse, "i"),
    });
    await user.click(toggleBtn);
    // After collapse the title should be gone
    expect(screen.queryByText(t.history.title)).not.toBeInTheDocument();
  });

  it("shows 'X hours ago' for entries created a few hours ago", async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const oldEntry = { ...MOCK_ENTRY, created_at: twoHoursAgo };
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([oldEntry]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
    // The date label should contain the "hoursAgo" suffix
    expect(screen.getByText(new RegExp(t.history.hoursAgo))).toBeInTheDocument();
  });

  it("shows 'X days ago' for entries created a few days ago", async () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const oldEntry = { ...MOCK_ENTRY, created_at: threeDaysAgo };
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([oldEntry]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
    expect(screen.getByText(new RegExp(t.history.daysAgo))).toBeInTheDocument();
  });

  it("shows locale date for entries older than 7 days", async () => {
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    const oldEntry = { ...MOCK_ENTRY, created_at: tenDaysAgo };
    (listSpecsDB as ReturnType<typeof vi.fn>).mockResolvedValue([oldEntry]);
    renderWithI18n(<SpecHistoryPanel {...DEFAULT_PROPS} />);
    await screen.findByText("My Awesome App");
    // Should show a localeDateString like "6/18/2026" — just check neither hoursAgo nor daysAgo
    expect(screen.queryByText(new RegExp(t.history.hoursAgo))).not.toBeInTheDocument();
    expect(screen.queryByText(new RegExp(t.history.daysAgo))).not.toBeInTheDocument();
  });
});
