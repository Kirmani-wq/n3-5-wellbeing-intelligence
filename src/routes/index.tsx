import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Lock,
  MessageCircleHeart,
  Send,
  Sparkles,
  ThumbsUp,
  X,
} from "lucide-react";
import { toast } from "sonner";
import sunriseBotanical from "@/assets/sunrise-botanical.png";
import { REFLECTION_PROMPT_CHIPS } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WellbeingBalanceVisual } from "@/components/home/WellbeingBalanceVisual";
import { MoodCheckInCard } from "@/components/home/MoodCheckInCard";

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

  const featuredInsight =
    insights.find((item) => item.status === "active") ?? insights[0];
  const completedHabits = habits.filter((h) => h.completed).length;

  const launchReflection = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      navigate({ to: "/companion" });
      return;
    }
    createCompanionThread(trimmed);
    setReflectionInput("");
    navigate({ to: "/companion" });
  };

  return (
    <div className="space-y-8">
      {/* Editorial Sunrise Greeting Header */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-(--shadow-card)">
        <img
          src={sunriseBotanical}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-right opacity-50 sm:w-3/5 sm:opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-card via-card/92 to-card/25"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 px-6 py-7 sm:px-9 sm:py-9 md:flex-row md:items-end">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium tracking-[0.14em] text-primary uppercase">
              Wednesday, November 25 · Quiet Morning
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Good morning, {preferences.displayName}.
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              You have a calm morning window before afternoon meetings begin. Take a moment to check
              in, untangle one thought, or keep today deliberately light.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Badge variant="demo" className="whitespace-nowrap">
              Interactive Prototype · Demo Data
            </Badge>
          </div>
        </div>
      </section>

      {/* Two-Column Desktop Composition */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Primary Left Column (7/12) */}
        <div className="space-y-7 lg:col-span-7">
          {/* AI Reflection Composer */}
          <section className="surface-card p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageCircleHeart className="h-4 w-4 text-primary" />
                <h2 className="font-editorial text-xl font-medium text-foreground">
                  Start a quiet reflection
                </h2>
              </div>
              <Link
                to="/companion"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Open Companion
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                launchReflection(reflectionInput);
              }}
              className="mt-4"
            >
              <textarea
                rows={3}
                value={reflectionInput}
                onChange={(e) => setReflectionInput(e.target.value)}
                placeholder="What is sitting quietly on your mind right now? No need to make it tidy…"
                className="w-full resize-none rounded-2xl border border-input bg-background/70 px-4 py-3.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/80 focus:border-primary/50 focus:outline-hidden"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  Thoughtful, non-diagnostic dialogue · Local demo replies
                </span>
                <Button type="submit" size="sm">
                  <Send className="h-3.5 w-3.5" />
                  Reflect with N3:5
                </Button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/70 pt-4">
              {REFLECTION_PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => launchReflection(chip)}
                  className="cursor-pointer rounded-full border border-border bg-surface-tinted/75 px-3 py-1.5 text-xs text-foreground/80 transition-colors hover:border-primary/30 hover:bg-primary-soft/60 hover:text-primary-soft-foreground"
                >
                  {chip}
                </button>
              ))}
            </div>
          </section>

          {/* Thoughtful Insight Card */}
          {featuredInsight && (
            <section className="surface-card relative overflow-hidden p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="hypothesis">
                    <Sparkles className="h-3 w-3" />
                    AI Hypothesis · {featuredInsight.confidence}
                  </Badge>
                  <Badge variant="demo">Demo sample</Badge>
                </div>
                <Link
                  to="/insights"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  All insights
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <h2 className="mt-3.5 font-editorial text-xl leading-snug font-medium text-foreground">
                {featuredInsight.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {featuredInsight.summary}
              </p>
              <p className="mt-3 rounded-xl bg-lavender-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-lavender-foreground">
                {featuredInsight.nonCausalNote}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {featuredInsight.provenance.map((source) => (
                    <span
                      key={source}
                      className="rounded-full bg-surface-tinted px-2.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {source}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      updateInsightStatus(featuredInsight.id, "confirmed");
                      toast.success("Marked as resonant in your local insights");
                    }}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Feels accurate
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      updateInsightStatus(featuredInsight.id, "dismissed", "Doesn't fit right now");
                      toast("Hypothesis dismissed — N3:5 will step back from this angle");
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* Calm Daily Action Checklist */}
          <section className="surface-card p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-editorial text-xl font-medium text-foreground">
                  Gentle actions for today
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {completedHabits} of {habits.length} completed · Choose what genuinely serves your
                  day
                </p>
              </div>
              <Link
                to="/habits"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Open Daily Habits
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ul className="mt-4 space-y-2.5">
              {habits.slice(0, 4).map((habit) => (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                      habit.completed
                        ? "border-primary/20 bg-primary-soft/45"
                        : "border-border bg-background/55 hover:bg-surface-tinted"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          habit.completed
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span>
                        <span
                          className={`block text-sm font-medium ${
                            habit.completed ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {habit.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {habit.cue}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-surface-tinted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                      {habit.duration}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Quiet Context Right Column (5/12) */}
        <div className="space-y-7 lg:col-span-5">
          <WellbeingBalanceVisual />
          <MoodCheckInCard />

          {/* Privacy & Boundaries Reminder */}
          <section className="surface-panel p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                <Lock className="h-4 w-4" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-editorial text-lg font-medium text-foreground">
                  Yours alone, with clear boundaries
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Your reflections are never shared with an employer or third party, and N3:5 never
                  makes clinical diagnoses. Everything you confirm or dismiss stays under your
                  control.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-medium">
                  <Link to="/settings" className="text-primary hover:underline">
                    Privacy controls
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSafetyOpen(true)}
                    className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Crisis & human support
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
