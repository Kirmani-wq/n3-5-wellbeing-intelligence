import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import type { DailyHabit } from "@/types/wellbeing";
import { MeaningfulActionCard } from "./MeaningfulActionCard";

const { wellbeing, toggleHabit } = vi.hoisted(() => ({
  wellbeing: vi.fn(),
  toggleHabit: vi.fn(),
}));

vi.mock("@/state/wellbeing-store", () => ({ useWellbeing: wellbeing }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

function habit(
  id: string,
  lowCapacityFriendly = true,
  completed = false,
): DailyHabit {
  return {
    id,
    title: id,
    cue: "When ready",
    period: "midday",
    duration: "3 min",
    completed,
    lowCapacityFriendly,
    category: "Routine",
  };
}

const plan = [habit("First action"), habit("Second action")];

function snapshot(overrides: Record<string, unknown> = {}) {
  wellbeing.mockReturnValue({
    habits: plan,
    pace: "steady",
    mode: "cloud",
    preferences: { timezone: "UTC" },
    isLoadingCloud: false,
    toggleHabit,
    ...overrides,
  });
}

beforeEach(() => {
  toggleHabit.mockReset();
  snapshot();
});
afterEach(cleanup);

describe("Today's meaningful action", () => {
  it("lets the user choose an alternative without changing the routine", () => {
    render(<MeaningfulActionCard />);
    expect(screen.getByText("First action")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Choose another" }));
    expect(screen.getByText("Second action")).toBeTruthy();
    expect(toggleHabit).not.toHaveBeenCalled();
  });

  it("uses the existing habit completion and shows its existing completed state", () => {
    const { rerender } = render(<MeaningfulActionCard />);
    fireEvent.click(screen.getByRole("button", { name: "Mark done" }));
    expect(toggleHabit).toHaveBeenCalledExactlyOnceWith("First action");
    snapshot({ habits: [habit("First action", true, true), plan[1]] });
    rerender(<MeaningfulActionCard />);
    expect(screen.getByText("Completed")).toBeTruthy();
    expect(screen.getByText("First action")).toBeTruthy();
  });

  it("allows the user to dismiss and restore the suggestion without marking completion", () => {
    render(<MeaningfulActionCard />);
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(screen.queryByText("First action")).toBeNull();
    expect(toggleHabit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Show suggestion" }));
    expect(screen.getByText("First action")).toBeTruthy();
  });

  it("honours low-capacity choices and gives an empty-plan route instead of fabricating data", () => {
    snapshot({ habits: [habit("Larger action", false)], pace: "low" });
    const { rerender } = render(<MeaningfulActionCard />);
    expect(screen.queryByText("Larger action")).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Open Daily Habits" })
        .getAttribute("href"),
    ).toBe("/habits");
    snapshot({ habits: [], isLoadingCloud: true });
    rerender(<MeaningfulActionCard />);
    expect(screen.getByRole("status").textContent).toContain("Loading");
  });
});
