import { useEffect, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarCheck2,
  Check,
  Info,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
} from "lucide-react";
import { toast } from "sonner";
import { REFLECTION_PROMPT_CHIPS } from "@/data/demo-data";
import { formatHomeGreeting } from "@/lib/greeting";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { LotusOrb } from "@/components/layout/N35Mark";
import { WellbeingRadarChart } from "@/components/home/WellbeingRadarChart";
import { MoodCheckInCard } from "@/components/home/MoodCheckInCard";
import { MeaningfulActionCard } from "@/components/home/MeaningfulActionCard";
import { VoicePreviewDialog } from "@/components/companion/VoicePreviewDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Home · N3:5 Personal Wellbeing Intelligence" },
      {
        name: "description",
        content:
          "Your quiet daily home in N3:5 — reflect with your AI companion, review patterns, check in gently, and choose realistic daily actions.",
      },
      { property: "og:title", content: "Home · N3:5 Personal Wellbeing Intelligence" },
      {
        property: "og:description",
        content:
          "Your quiet daily home in N3:5 — reflect with your AI companion, review patterns, check in gently, and choose realistic daily actions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeDashboard,
});

function HomeDashboard() {
  const navigate = useNavigate();
  const {
    preferences,
    insights,
    habits,
    toggleHabit,
    updateInsightStatus,
    createCompanionThread,
    setSafetyOpen,
  } = useWellbeing();

  const [reflectionInput, setReflectionInput] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [radarWindow, setRadarWindow] = useState<"4w" | "all">("4w");
  const [localHour, setLocalHour] = useState<number>(9);

  useEffect(() => {
    setLocalHour(new Date().getHours());
  }, []);

  const greetingTitle = formatHomeGreeting(localHour, preferences.displayName);

  const featuredInsight =
    insights.find((item) => item.status === "active") ?? insights[0];
  const todayHabits = habits.slice(0, 3);
  const completedHabits = todayHabits.filter((h) => h.completed).length;
  const habitRatio = Math.round((completedHabits / Math.max(1, todayHabits.length)) * 100);

  const launchReflection = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      navigate({ to: "/companion" });
      return;
    }
    if (trimmed === "Show me patterns") {
      navigate({ to: "/insights" });
      return;
    }
    if (trimmed === "Suggest a calming exercise") {
      navigate({ to: "/habits" });
      return;
    }
    createCompanionThread(trimmed);
    setReflectionInput("");
    navigate({ to: "/companion" });
  };

  return (
    <div>
      <PageBanner
        title={greetingTitle}
        subtitle="A little progress, at your own pace."
      />

      {/* Two-Column Desktop Composition */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Primary Left Column (7/12) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Signature Lavender-Mist Reflection Card */}
          <section className="surface-lavender-aura p-6 sm:p-7">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <LotusOrb size="md" className="mx-auto sm:mx-0" />
              <div className="w-full flex-1 space-y-2">
                <h2 className="font-editorial text-xl font-medium text-foreground">
                  Your space to reflect
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  You mentioned feeling stretched this week. Would you like to explore what's been
                  contributing to that?
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    launchReflection(reflectionInput);
                  }}
                  className="mt-3 flex items-center gap-2 rounded-full border border-border/90 bg-card/95 py-1.5 pr-1.5 pl-4 shadow-2xs"
                >
                  <input
                    type="text"
                    value={reflectionInput}
                    onChange={(e) => setReflectionInput(e.target.value)}
                    placeholder="Share what's on your mind…"
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
                  />
                  <button
                    type="button"
                    aria-label="Preview voice reflection"
                    onClick={() => setVoiceOpen(true)}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-lavender-soft text-lavender-foreground transition-colors hover:bg-lavender-soft/75"
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                  {reflectionInput.trim() && (
                    <button
                      type="submit"
                      aria-label="Send reflection"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  )}
                </form>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {REFLECTION_PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => launchReflection(chip)}
                  className="cursor-pointer rounded-full border border-border bg-card/95 px-3.5 py-1.5 text-xs font-medium text-foreground/85 shadow-2xs transition-colors hover:border-primary/35 hover:bg-primary-soft/55"
                >
                  {chip}
                </button>
              ))}
            </div>
          </section>

          <MeaningfulActionCard />

          {/* Your Wellbeing, Over Time — 8-Dimension Radar Card */}
          <section className="surface-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                <h2 className="font-editorial text-lg font-medium text-foreground">
                  Your wellbeing, over time
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="demo">Demo</Badge>
                <button
                  type="button"
                  onClick={() => setRadarWindow((w) => (w === "4w" ? "all" : "4w"))}
                  className="cursor-pointer rounded-full border border-border bg-background/85 px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:bg-surface-tinted"
                >
                  {radarWindow === "4w" ? "Last 4 weeks ▾" : "All demo notes ▾"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <WellbeingRadarChart compact />
              </div>

              <div className="space-y-4 md:col-span-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Personal Rhythm</p>
                  <p className="mt-1 font-editorial text-2xl font-medium text-foreground">
                    {radarWindow === "4w" ? "Steady & grounded" : "Broadening picture"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Qualitative profile balance across your 8 dimensions — no clinical or
                    diagnostic scores.
                  </p>
                </div>

                <div className="surface-sage-tint p-4">
                  <Sprout className="h-5 w-5 text-primary" />
                  <p className="mt-2 text-sm font-medium text-foreground">
                    You're building steady rhythm
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Keep returning gently to your daily anchors.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Daily Mood & Energy Check-In */}
          <MoodCheckInCard />
        </div>

        {/* Quiet Context Right Column (5/12) */}
        <div className="space-y-6 lg:col-span-5">
          {/* A Pattern to Explore Card */}
          {featuredInsight && (
            <section className="surface-card relative p-6">
              <svg
                viewBox="0 0 28 24"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-4 h-5 w-6 text-lavender/45"
              >
                <path d="M6 12L10 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M13 14L22 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M15 19L24 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lavender-soft text-lavender">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="font-editorial text-lg font-medium text-foreground">
                    A pattern to explore
                  </h2>
                </div>
                <Badge variant="hypothesis" className="mr-6">
                  AI Hypothesis
                </Badge>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-foreground/90">
                {featuredInsight.title}.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {featuredInsight.nonCausalNote}
              </p>

              <p className="mt-4 text-xs font-semibold text-foreground">
                Does this feel accurate?
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Button
                  className="rounded-full"
                  onClick={() => {
                    updateInsightStatus(featuredInsight.id, "confirmed");
                    toast.success("Confirmed as resonant in your local insights");
                  }}
                >
                  <Check className="h-4 w-4" />
                  Yes
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    updateInsightStatus(featuredInsight.id, "dismissed", "Not quite");
                    toast("Noted — you can review or restore it in Insights");
                  }}
                >
                  Not quite
                </Button>
              </div>
            </section>
          )}

          {/* Today, Gently Checklist Card */}
          <section className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4 text-lavender" />
                <h2 className="font-editorial text-lg font-medium text-foreground">
                  Today, gently
                </h2>
              </div>
              <Link
                to="/habits"
                className="text-xs font-medium text-primary hover:underline"
              >
                Full plan
              </Link>
            </div>

            <ul className="mt-4 space-y-3">
              {todayHabits.map((habit) => (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className="flex w-full cursor-pointer items-center gap-3 text-left transition-opacity hover:opacity-85"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        habit.completed
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span
                      className={`text-sm ${
                        habit.completed ? "text-muted-foreground line-through" : "text-foreground"
                      }`}
                    >
                      {habit.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-tinted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${habitRatio}%` }}
                />
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {completedHabits} of {todayHabits.length} completed
              </span>
            </div>
          </section>

          {/* Quiet Single-Row Privacy Reminder directly under Today, gently — matches reference */}
          <section className="surface-sage-tint flex items-center justify-between gap-3 px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <p className="text-xs leading-relaxed text-foreground/85">
                Your reflections are private. You control what is remembered.
              </p>
            </div>
            <button
              type="button"
              aria-label="Safety and privacy boundaries"
              onClick={() => setSafetyOpen(true)}
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <Info className="h-4 w-4" />
            </button>
          </section>
        </div>
      </div>

      <VoicePreviewDialog open={voiceOpen} onOpenChange={setVoiceOpen} />
    </div>
  );
}
