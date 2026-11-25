import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Leaf, Play, Plus, Sun, Sunset, Sunrise } from "lucide-react";
import { toast } from "sonner";
import { GUIDED_EXERCISES } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

function HabitsPage() {
  const { habits, pace, setPace, toggleHabit, addHabit } = useWellbeing();
  const [activeExercise, setActiveExercise] = useState<GuidedExercise | null>(null);
  const [exerciseFilter, setExerciseFilter] = useState<"all" | ExerciseKind>("all");
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCue, setNewCue] = useState("");
  const [newPeriod, setNewPeriod] = useState<RoutinePeriod>("midday");

  const visibleHabits =
    pace === "low" ? habits.filter((h) => h.lowCapacityFriendly) : habits;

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
    <div className="space-y-8">
      {/* Header & Adaptive Pace Selector */}
      <header className="space-y-5 border-b border-border/80 pb-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-1.5">
            <Badge variant="demo">Supportive action centre · No streak pressure</Badge>
            <h1 className="font-editorial text-3xl font-normal text-foreground sm:text-4xl">
              Daily Habits & Interventions
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Turn what you know about yourself into realistic daily anchors. Adapt today's pace to
              match your actual capacity — never punitive, never gamified.
            </p>
          </div>
          <Button variant="soft" size="sm" onClick={() => setShowAddHabit((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showAddHabit ? "Close form" : "Add gentle anchor"}
          </Button>
        </div>

        {/* Capacity selector */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {PACE_OPTIONS.map((option) => {
            const active = pace === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setPace(option.id)}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-primary/40 bg-primary-soft/65 shadow-2xs"
                    : "border-border bg-card hover:bg-surface-tinted"
                }`}
              >
                <p className="text-sm font-medium text-foreground">{option.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{option.note}</p>
              </button>
            );
          })}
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
      </header>

      {/* Routine Planner + ADHD Breakdown */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-medium text-foreground">
              Today's routine rhythm
            </h2>
            {pace === "low" && (
              <Badge variant="sunrise">Simplified for low capacity</Badge>
            )}
          </div>

          <div className="space-y-4">
            {PERIODS.map((period) => {
              const Icon = period.icon;
              const items = visibleHabits.filter((h) => h.period === period.id);
              return (
                <div key={period.id} className="surface-card p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                    {period.label}
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Nothing scheduled for this window on a low-capacity day.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {items.map((habit) => (
                        <li key={habit.id}>
                          <button
                            type="button"
                            onClick={() => toggleHabit(habit.id)}
                            className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                              habit.completed
                                ? "border-primary/25 bg-primary-soft/45"
                                : "border-border bg-background/50 hover:bg-surface-tinted"
                            }`}
                          >
                            <span className="flex items-start gap-3">
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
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
                                    habit.completed
                                      ? "text-muted-foreground line-through"
                                      : "text-foreground"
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
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="lg:col-span-6">
          <AdhdTaskBreakdown />
        </div>
      </div>

      {/* Guided Interventions Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-foreground">
              Guided exercises & resets
            </h2>
            <p className="text-xs text-muted-foreground">
              Short, realistic practices matched to your intervention preferences
            </p>
          </div>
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
                <Button size="sm" variant="outline" onClick={() => setActiveExercise(ex)}>
                  <Play className="h-3.5 w-3.5" />
                  Begin practice
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ExerciseSessionModal exercise={activeExercise} onClose={() => setActiveExercise(null)} />
    </div>
  );
}