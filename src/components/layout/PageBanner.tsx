import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, User } from "lucide-react";
import horizonMistBanner from "@/assets/horizon-mist-banner.png";
import { getProfileInitial } from "@/lib/greeting";
import { useWellbeing } from "@/state/wellbeing-store";

export interface PageBannerTab {
  id: string;
  label: string;
}

interface PageBannerProps {
  title: string;
  subtitle: string;
  showHeart?: boolean;
  tabs?: PageBannerTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  rightAction?: ReactNode;
}

export function PageBanner({
  title,
  subtitle,
  showHeart = true,
  tabs,
  activeTab,
  onTabChange,
  rightAction,
}: PageBannerProps) {
  const { preferences, mode } = useWellbeing();
  const initial = getProfileInitial(preferences.displayName);

  return (
    <header className="relative -mx-4 mb-6 overflow-hidden border-b border-border/80 sm:-mx-7 lg:-mx-10 lg:-mt-8">
      <img
        src={horizonMistBanner}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/95 via-background/60 to-transparent"
      />

      <div className="relative z-10 px-4 pt-6 sm:px-7 lg:px-10 lg:pt-7">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5">
          <div className="space-y-1">
            <h1 className="font-editorial text-2xl font-medium tracking-tight text-foreground sm:text-[1.95rem]">
              {title}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span>{subtitle}</span>
              {showHeart && <Heart className="h-3.5 w-3.5 text-muted-foreground/75" />}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {rightAction}
            {mode === "cloud" ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground/85 shadow-2xs backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Private Account
              </span>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-full border border-border/90 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground/85 shadow-2xs backdrop-blur-xs transition-colors hover:border-primary/40"
              >
                <span className="h-2 w-2 rounded-full bg-primary" />
                Demo Prototype · Sign in
              </Link>
            )}
            <Link
              to="/settings"
              aria-label="Profile and settings"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-lavender/25 bg-lavender-soft text-sm font-medium text-lavender-foreground transition-transform hover:scale-105"
            >
              {initial ?? <User className="h-4 w-4" aria-hidden="true" />}
            </Link>
          </div>
        </div>

        {tabs && tabs.length > 0 && (
          <div
            role="tablist"
            className="-mb-px flex items-center gap-6 overflow-x-auto pt-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange?.(tab.id)}
                  className={`cursor-pointer whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}