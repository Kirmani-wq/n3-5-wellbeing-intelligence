import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Compass,
  HeartHandshake,
  Home,
  Leaf,
  LineChart,
  Menu,
  MessageCircleHeart,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";
import { N35Mark } from "./N35Mark";
import { SafetyDialog } from "./SafetyDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useWellbeing } from "@/state/wellbeing-store";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, short: "Home" },
  { to: "/companion", label: "AI Companion", icon: MessageCircleHeart, short: "Companion" },
  { to: "/wellbeing", label: "My Wellbeing", icon: UserRound, short: "Wellbeing" },
  { to: "/insights", label: "Insights", icon: Sparkles, short: "Insights" },
  { to: "/habits", label: "Daily Habits", icon: Leaf, short: "Habits" },
  { to: "/progress", label: "Progress", icon: LineChart, short: "Progress" },
  { to: "/settings", label: "Settings & Privacy", icon: Settings, short: "Settings" },
] as const;

const MOBILE_BAR_ITEMS = NAV_ITEMS.slice(0, 5);

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav aria-label="Primary navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-2xs"
                : "text-sidebar-foreground/75 hover:bg-surface-tinted hover:text-sidebar-foreground"
            }`}
          >
            <Icon
              className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { preferences, setSafetyOpen } = useWellbeing();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1480px]">
        {/* Desktop editorial left rail */}
        <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar px-5 py-7 lg:flex">
          <div className="space-y-7">
            <div className="flex items-center justify-between px-1">
              <Link to="/" aria-label="N3:5 Home">
                <N35Mark />
              </Link>
            </div>

            <NavLinks />
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-border bg-card/85 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">
                  {preferences.displayName}'s Space
                </span>
                <Badge variant="demo">Demo</Badge>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                Interactive frontend prototype. Local demo state only — no backend connected.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSafetyOpen(true)}
              className="w-full justify-start gap-2.5 rounded-xl border-border/80 bg-card/70 text-foreground/85 hover:bg-primary-soft/50"
            >
              <HeartHandshake className="h-4 w-4 text-primary" />
              Safety & human support
            </Button>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Tablet & Mobile top bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-background/90 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="flex items-center gap-2.5">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <Link to="/" aria-label="N3:5 Home">
                <N35Mark />
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="demo" className="hidden sm:inline-flex">
                Local Demo
              </Badge>
              <Button
                variant="soft"
                size="sm"
                onClick={() => setSafetyOpen(true)}
                aria-label="Safety and support resources"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Support</span>
              </Button>
            </div>
          </header>

          {/* Page canvas */}
          <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 pt-6 pb-24 sm:px-7 sm:pt-8 lg:px-10 lg:py-10">
            {children}
          </main>
        </div>
      </div>

      {/* Slide-out navigation drawer for tablet & mobile */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-[280px] border-r border-border bg-sidebar p-5">
          <SheetHeader className="mb-6 text-left">
            <SheetTitle>
              <N35Mark />
            </SheetTitle>
          </SheetHeader>
          <NavLinks onNavigate={() => setDrawerOpen(false)} />
          <div className="mt-6 space-y-3 border-t border-border pt-5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Compass className="h-3.5 w-3.5 text-primary" />
              Frontend prototype · Local demo data
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                setDrawerOpen(false);
                setSafetyOpen(true);
              }}
            >
              <HeartHandshake className="h-4 w-4 text-primary" />
              Safety & boundaries
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile quick bottom navigation */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {MOBILE_BAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                    active ? "bg-primary-soft/75 text-primary-soft-foreground" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <SafetyDialog />
    </div>
  );
}