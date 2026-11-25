import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Leaf, Play, Plus, Sun, Sunset, Sunrise } from "lucide-react";
import { toast } from "sonner";
import { GUIDED_EXERCISES } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { AdhdTaskBreakdown } from "@/components/habits/AdhdTaskBreakdown";
import { ExerciseSessionModal } from "@/components/habits/ExerciseSessionModal";
import type { EnergyPace, ExerciseKind, GuidedExercise, RoutinePeriod } from "@/types/wellbeing";

export const Route = createFileRoute("/habits")({
  head: () => ({
    meta: [
      { title: "Daily Habits & Interventions · N3:5" },
      {
        name: "description",
        content:
          "Adaptive daily routines, ADHD-friendly task breakdown, grounding, breathing, emotional regulation, and gentle focus sessions.",
      },
      { property: "og:title", content: "Daily Habits & Interventions · N3:5" },
      {
        property: "og:description",
        content:
          "Adaptive daily routines, ADHD-friendly task breakdown, grounding, breathing, emotional regulation, and gentle focus sessions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HabitsPage,
});

const PACE_OPTIONS: { id: EnergyPace; label: string; note: string }[] = [
  { id: "full", label: "Full energy", note: "Show complete routine & deeper focus blocks" },
  { id: "steady", label: "Steady pace", note: "Balanced anchors with built-in buffers" },
  { id: "low", label: "Low-capacity day", note: "Prioritise gentle, low-friction essentials only" },
];

const PERIODS: { id: RoutinePeriod; label: string; icon: typeof Sunrise }[] = [
  { id: "morning", label: "Morning", icon: Sunrise },
  { id: "midday", label: "Midday", icon: Sun },
  { id: "evening", label: "Evening", icon: Sunset },
];

const WEEK_RHYTHM_BARS = [
  { day: "Mon", height: 32 },
  { day: "Tue", height: 48 },
  { day: "Wed", height: 42 },
  { day: "Thu", height: 66 },
  { day: "Fri", height: 82 },
  { day: "Sat", height: 70 },
  { day: "Sun", height: 86 },
];

function HabitsPage() {
  const { habits, pace, setPace, toggleHabit, addHabit } = useWellbeing();
  const [activeTab, setActiveTab] = useState<string>("plan");
  const [activeExercise, setActiveExercise] = useState<GuidedExercise | null>(null);
  const [exerciseFilter, setExerciseFilter] = useState<"all" | ExerciseKind>("all");
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCue, setNewCue] = useState("");
  const [newPeriod, setNewPeriod] = useState<RoutinePeriod>("midday");

  const visibleHabits =
    pace === "low" ? habits.filter((h) => h.lowCapacityFriendly) : habits;
  const doneCount = visibleHabits.filter((h) => h.completed).length;
  const pct = Math.round((doneCount / Math.max(1, visibleHabits.length)) * 100);
  const featuredBreathing = GUIDED_EXERCISES[0]!;

  const filteredExercises =
    exerciseFilter === "all"
      ? GUIDED_EXERCISES
      : GUIDED_EXERCISES.filter((e) => e.kind === exerciseFilter);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addHabit(newTitle, newCue, newPeriod, "5 min", true);
    setNewTitle("");
    setNewCue("");
    setShowAddHabit(false);
    toast.success("Added to your daily routine");
  };

  return (
    <div>
      <PageBanner
        title="Daily Habits"
        subtitle="Small steps. Big changes."
        tabs={[
          { id: "plan", label: "My Plan" },
          { id: "exercises", label: "Exercises" },
          { id: "builder", label: "Routine Builder" },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* MY PLAN TAB — matches 04_daily_habits_reference.png */}
      {activeTab === "plan" && (
        <div className="space-y-6">
          {/* Top split: Today's Plan + Lavender-Mist Featured Breathing Exercise */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="surface-card flex flex-col justify-between p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-semibold text-foreground">
                    Today's Plan
                  </h2>
                  <span className="text-xs font-medium text-primary">
                    {doneCount} of {visibleHabits.length} completed
                  </span>
                </div>

                {/* Clean sage progress bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-tinted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Adaptive capacity pills */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {PACE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPace(option.id)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        pace === option.id
                          ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <ul className="mt-5 space-y-3.5">
                  {visibleHabits.map((habit) => (
                    <li key={habit.id}>
                      <button
                        type="button"
                        onClick={() => toggleHabit(habit.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left transition-opacity hover:opacity-85"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              habit.completed
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card text-transparent"
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <span
                            className={`text-sm ${
                              habit.completed
                                ? "text-muted-foreground line-through"
                                : "font-medium text-foreground"
                            }`}
                          >
                            {habit.title}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {habit.duration}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("builder")}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-background/70 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-tinted"
                >
                  View Full Plan
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* Right column: Lavender Botanical Featured Exercise + Weekly Rhythm Bars */}
            <div className="space-y-6 lg:col-span-5">
              <section className="surface-lavender-aura relative overflow-hidden p-6 sm:p-7">
                <svg
                  viewBox="0 0 180 180"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -bottom-3 h-44 w-44 text-primary/25"
                >
                  <path
                    d="M118 175C122 132 132 82 146 34"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M126 128C96 120 78 100 76 74C102 80 120 100 126 128Z"
                    fill="currentColor"
                    fillOpacity="0.45"
                  />
                  <path
                    d="M134 94C110 80 96 58 98 34C120 44 132 66 134 94Z"
                    fill="currentColor"
                    fillOpacity="0.38"
                  />
                  <path
                    d="M128 134C148 118 164 102 174 82C154 90 138 110 128 134Z"
                    fill="currentColor"
                    fillOpacity="0.35"
                  />
                  <path
                    d="M138 82C152 68 162 52 168 34C152 44 142 62 138 82Z"
                    fill="currentColor"
                    fillOpacity="0.3"
                  />
                </svg>
                <div className="relative z-10 max-w-xs space-y-2">
                  <p className="text-xs font-semibold text-foreground/85">Try This Exercise</p>
                  <h2 className="font-editorial text-2xl font-medium text-foreground">
                    {featuredBreathing.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Calm your mind in just 1 minute.
                  </p>
                  <div className="pt-3">
                    <Button
                      className="rounded-full px-6"
                      onClick={() => setActiveExercise(featuredBreathing)}
                    >
                      Start Exercise
                    </Button>
                  </div>
                </div>
              </section>

              {/* Two-card compact rhythm row matching 04/06 reference bottom split */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <section className="surface-card flex flex-col justify-between p-5 sm:col-span-5">
                  <p className="text-xs font-semibold text-foreground">Gentle Rhythm</p>
                  <div className="my-3 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sunrise-soft text-sunrise-foreground">
                      <Leaf className="h-4 w-4" />
                    </span>
                    <p className="font-editorial text-2xl font-medium text-foreground">5 of 7</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Steady days this week — no streak pressure (demo)
                  </p>
                </section>

                <section className="surface-card flex flex-col justify-between p-5 sm:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">This week</p>
                    <Badge variant="demo">Demo</Badge>
                  </div>
                  <div className="mt-4 flex h-20 items-end justify-between gap-1.5">
                    {WEEK_RHYTHM_BARS.map((bar) => (
                      <div key={bar.day} className="flex flex-1 flex-col items-center gap-1">
                        <div
                          className="w-full max-w-[16px] rounded-t-md bg-primary/75 transition-all"
                          style={{ height: `${Math.round(bar.height * 0.72)}px` }}
                        />
                        <span className="text-[9px] text-muted-foreground">
                          {bar.day.slice(0, 1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* ADHD-Friendly Micro-Step Task Breakdown */}
          <AdhdTaskBreakdown />
        </div>
      )}

      {/* EXERCISES TAB */}
      {activeTab === "exercises" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Short, realistic grounding, breathing, regulation, and focus practices.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "breathing", label: "Breathing" },
                  { id: "grounding", label: "Grounding" },
                  { id: "regulation", label: "Regulation" },
                  { id: "focus", label: "Focus" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setExerciseFilter(cat.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    exerciseFilter === cat.id
                      ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredExercises.map((ex) => (
              <article key={ex.id} className="surface-card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="sky">{ex.categoryLabel}</Badge>
                    <span className="text-xs text-muted-foreground">{ex.duration}</span>
                  </div>
                  <h3 className="mt-3 font-editorial text-xl font-medium text-foreground">
                    {ex.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {ex.description}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-primary">
                    <Leaf className="h-3.5 w-3.5 shrink-0" />
                    Helpful {ex.whenHelpful.toLowerCase()}
                  </p>
                </div>
                <div className="mt-5">
                  <Button size="sm" className="rounded-full" onClick={() => setActiveExercise(ex)}>
                    <Play className="h-3.5 w-3.5" />
                    Begin practice
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ROUTINE BUILDER TAB */}
      {activeTab === "builder" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Organise gentle anchors across morning, midday, and evening without rigid schedules.
            </p>
            <Button variant="soft" size="sm" className="rounded-full" onClick={() => setShowAddHabit((v) => !v)}>
              <Plus className="h-4 w-4" />
              {showAddHabit ? "Close form" : "Add gentle anchor"}
            </Button>
          </div>

          {showAddHabit && (
            <form
              onSubmit={handleAddHabit}
              className="surface-panel grid grid-cols-1 gap-3 p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Gentle action (e.g. Drink a full glass of water before lunch)"
                className="rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden sm:col-span-5"
              />
              <input
                type="text"
                value={newCue}
                onChange={(e) => setNewCue(e.target.value)}
                placeholder="Helpful cue (e.g. After morning call)"
                className="rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden sm:col-span-4"
              />
              <select
                value={newPeriod}
                onChange={(e) => setNewPeriod(e.target.value as RoutinePeriod)}
                aria-label="Time of day"
                className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden sm:col-span-2"
              >
                <option value="morning">Morning</option>
                <option value="midday">Midday</option>
                <option value="evening">Evening</option>
              </select>
              <Button type="submit" size="sm" className="h-10 sm:col-span-1">
                Save
              </Button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PERIODS.map((period) => {
              const Icon = period.icon;
              const items = habits.filter((h) => h.period === period.id);
              return (
                <div key={period.id} className="surface-card p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    <Icon className="h-4 w-4 text-primary" />
                    {period.label}
                  </div>
                  <ul className="space-y-2.5">
                    {items.map((habit) => (
                      <li key={habit.id}>
                        <button
                          type="button"
                          onClick={() => toggleHabit(habit.id)}
                          className={`flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-left transition-colors ${
                            habit.completed
                              ? "border-primary/25 bg-primary-soft/45"
                              : "border-border bg-background/50 hover:bg-surface-tinted"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              habit.completed
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card text-transparent"
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          <span>
                            <span className={`block text-xs font-medium ${habit.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                              {habit.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {habit.cue} · {habit.duration}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ExerciseSessionModal exercise={activeExercise} onClose={() => setActiveExercise(null)} />
    </div>
  );
}