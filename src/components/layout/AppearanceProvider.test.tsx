import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  APPEARANCE_STORAGE_KEY,
  parseAppearance,
  resolveAppearance,
} from "@/lib/appearance";
import { AppearanceProvider, AppearanceSetting } from "./AppearanceProvider";

function renderSetting() {
  return render(
    <AppearanceProvider>
      <AppearanceSetting />
    </AppearanceProvider>,
  );
}

beforeEach(() => {
  window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.classList.remove("dark");
});

describe("appearance", () => {
  it("preserves the existing light theme by default and handles invalid preferences", async () => {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, "invalid");
    renderSetting();
    await waitFor(() =>
      expect(
        (screen.getByRole("radio", { name: "Light" }) as HTMLInputElement)
          .checked,
      ).toBe(true),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(parseAppearance(null)).toBe("light");
  });

  it("applies and restores a browser-local dark preference", async () => {
    const first = renderSetting();
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    await waitFor(() =>
      expect(document.documentElement.classList.contains("dark")).toBe(true),
    );
    expect(window.localStorage.getItem(APPEARANCE_STORAGE_KEY)).toBe("dark");
    first.unmount();
    document.documentElement.classList.remove("dark");
    renderSetting();
    await waitFor(() =>
      expect(document.documentElement.classList.contains("dark")).toBe(true),
    );
    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    await waitFor(() =>
      expect(document.documentElement.classList.contains("dark")).toBe(false),
    );
  });

  it("follows system colour scheme changes without changing an explicit light choice", async () => {
    let dark = true;
    let listener: (() => void) | undefined;
    const media = {
      get matches() {
        return dark;
      },
      addEventListener: vi.fn((_type: string, fn: () => void) => {
        listener = fn;
      }),
      removeEventListener: vi.fn(() => {
        listener = undefined;
      }),
    };
    vi.spyOn(window, "matchMedia").mockReturnValue(
      media as unknown as MediaQueryList,
    );
    renderSetting();
    fireEvent.click(screen.getByRole("radio", { name: "System" }));
    await waitFor(() =>
      expect(document.documentElement.classList.contains("dark")).toBe(true),
    );
    dark = false;
    act(() => listener?.());
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(listener).toBeUndefined();
    expect(resolveAppearance("light", true)).toBe("light");
  });
});
