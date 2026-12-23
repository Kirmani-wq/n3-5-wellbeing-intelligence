import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  APPEARANCE_STORAGE_KEY,
  parseAppearance,
  resolveAppearance,
  type AppearancePreference,
} from "@/lib/appearance";

type AppearanceContextValue = {
  preference: AppearancePreference;
  setPreference: (preference: AppearancePreference) => void;
  ready: boolean;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  // The original N3:5 light palette remains the default, including on SSR.
  const [preference, setPreference] = useState<AppearancePreference>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setPreference(
        parseAppearance(window.localStorage.getItem(APPEARANCE_STORAGE_KEY)),
      );
    } catch {
      // The appearance can still be changed in this session without storage.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : undefined;
    const apply = () => {
      document.documentElement.classList.toggle(
        "dark",
        resolveAppearance(preference, media?.matches ?? false) === "dark",
      );
    };
    apply();
    try {
      // Browser-only visual preference. No wellbeing data or account information.
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, preference);
    } catch {
      // Private browsing or unavailable storage must not prevent the theme change.
    }
    if (preference === "system") media?.addEventListener?.("change", apply);
    return () => {
      if (preference === "system")
        media?.removeEventListener?.("change", apply);
    };
  }, [preference, ready]);

  return (
    <AppearanceContext.Provider value={{ preference, setPreference, ready }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function AppearanceSetting() {
  const context = useContext(AppearanceContext);
  if (!context)
    throw new Error("AppearanceSetting requires AppearanceProvider");
  const { preference, setPreference, ready } = context;

  return (
    <fieldset disabled={!ready}>
      <legend className="text-xs font-medium text-foreground/85">
        Appearance
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {(["light", "dark", "system"] as const).map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-within:ring-2 focus-within:ring-ring/50 ${
              preference === option
                ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <input
              type="radio"
              name="n35-appearance"
              value={option}
              checked={preference === option}
              onChange={() => setPreference(option)}
              className="accent-primary"
            />
            {option === "light"
              ? "Light"
              : option === "dark"
                ? "Dark"
                : "System"}
          </label>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Saved on this browser.
      </p>
    </fieldset>
  );
}
