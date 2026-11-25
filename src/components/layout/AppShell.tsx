import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  Heart,
  HeartHandshake,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { N35Mark } from "./N35Mark";
import { SafetyDialog } from "./SafetyDialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/state/auth-store";
import { useWellbeing } from "@/state/wellbeing-store";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, short: "Home" },
  { to: "/companion", label: "AI Companion", icon: MessageCircle, short: "Companion" },
  { to: "/wellbeing", label: "My Wellbeing", icon: Heart, short: "Wellbeing" },
  { to: "/insights", label: "Insights", icon: BarChart3, short: "Insights" },
  { to: "/habits", label: "Daily Habits", icon: CalendarCheck2, short: "Habits" },
  { to: "/progress", label: "Progress", icon: Trophy, short: "Progress" },
  { to: "/settings", label: "Settings", icon: Settings, short: "Settings" },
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
  const { user, signOut } = useAuth();
  const { setSafetyOpen } = useWellbeing();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (pathname === "/auth" || pathname === "/reset-password") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {children}
        <SafetyDialog />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1480px]">
        {/* Desktop editorial left rail */}
        <aside className="sticky top-0 hidden h-screen w-[228px] shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
          <div className="space-y-6">
            <div className="flex justify-center pt-1">
              <Link to="/" aria-label="N3:5 Home">
                <N35Mark layout="stacked" />
              </Link>
            </div>

            <NavLinks />
          </div>

          <div className="space-y-2.5">
            <Link
              to="/settings"
              className="surface-sage-tint block p-3.5 transition-colors hover:bg-primary-soft/75"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs leading-snug font-medium text-foreground">
                    Your privacy is our priority
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                    Learn more
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSafetyOpen(true)}
              className="w-full justify-start gap-2 rounded-xl text-xs text-muted-foreground hover:text-foreground"
            >
              <HeartHandshake className="h-3.5 w-3.5 text-primary" />
              Safety & human support
            </Button>

            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void signOut()}
                className="w-full justify-start gap-2 rounded-xl text-xs text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-3.5 w-3.5 text-primary" />
                Sign out
              </Button>
            ) : (
              <Link
                to="/auth"
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-surface-tinted"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in / Create account
              </Link>
            )}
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
                <N35Mark layout="inline" />
              </Link>
            </div>

            <div className="flex items-center gap-2">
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
          <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-24 sm:px-7 lg:px-10 lg:pt-8 lg:pb-12">
            {children}
          </main>
        </div>
      </div>

      {/* Slide-out navigation drawer for tablet & mobile */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-[280px] border-r border-border bg-sidebar p-5">
          <SheetHeader className="mb-6 items-center text-center">
            <SheetTitle>
              <N35Mark layout="stacked" />
            </SheetTitle>
          </SheetHeader>
          <NavLinks onNavigate={() => setDrawerOpen(false)} />
          <div className="mt-6 space-y-3 border-t border-border pt-5">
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
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  setDrawerOpen(false);
                  void signOut();
                }}
              >
                <LogOut className="h-4 w-4 text-primary" />
                Sign out
              </Button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setDrawerOpen(false)}
                className="flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-medium text-primary"
              >
                <LogIn className="h-4 w-4" />
                Sign in / Create account
              </Link>
            )}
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