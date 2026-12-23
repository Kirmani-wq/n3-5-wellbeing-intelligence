export const APPEARANCE_STORAGE_KEY = "n35-appearance";
export type AppearancePreference = "light" | "dark" | "system";

export function parseAppearance(value: unknown): AppearancePreference {
  return value === "dark" || value === "system" ? value : "light";
}

export function resolveAppearance(
  preference: AppearancePreference,
  systemDark: boolean,
): "light" | "dark" {
  return preference === "system" ? (systemDark ? "dark" : "light") : preference;
}
