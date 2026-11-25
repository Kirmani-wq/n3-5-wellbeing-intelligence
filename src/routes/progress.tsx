import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoodEnergyChart } from "@/components/progress/MoodEnergyChart";
import type { InterventionReflection, ProgressGoal } from "@/types/wellbeing";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress & Rhythm · N3:5" },
      {
        name: "description",
        content:
          "Personal mood and energy rhythm trends, gentle habit consistency, goals, milestones, and reflections on what genuinely helps.",
      },
      { property: "og:title", content: "Progress & Rhythm · N3:5" },
      {
        property: "og:description",
        content:
          "Personal mood and energy rhythm trends, gentle habit consistency, goals, milestones, and reflections on what genuinely helps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

const CONSISTENCY_DEMO = [
  { name: "Morning daylight", days: [true, true, false, true, true, true, true] },
  { name: "One anchor priority", days: [true, true, true, false, true, true, true] },
  { name: "Afternoon unplugged walk", days: [false, true, false, true, true, false, true] },
  { name: "6 p.m. shutdown boundary", days: [true, false, true, true, false, true, true] },
];
const DAY_LABELS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];

function ProgressPage() {
  const { checkIns, goals, reflections, updateGoalStatus, addInterventionReflection } =
    useWellbeing();
  const [range, setRange] = useState<"7" | "14">("14");
  const [showReflectionForm, setShowReflectionForm] = useState(false);
  const [practice, setPractice] = useState("");
  const [context, setContext] = useState("");
  const [helpfulness, setHelpfulness] =
    useState<InterventionReflection["helpfulness"]>("Genuinely helpful");
  const [note, setNote] = useState("");

  const chartData = range === "7" ? checkIns.slice(-7) : checkIns;

  const cycleGoalStatus = (goal: ProgressGoal) => {
    const order: ProgressGoal["status"][] = ["Adjusting", "In rhythm", "Milestone reached"];
    const next = order[(order.indexOf(goal.status) + 1) % order.length] ?? "In rhythm";
    updateGoalStatus(goal.id, next);
    toast.success(`Updated goal to "${next}"`);
  };

  const handleAddReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!practice.trim() || !note.trim()) return;
    addInterventionReflection(practice, context, helpfulness, note);
    setPractice("");
    setContext("");
    setNote("");
    setShowReflectionForm(false);
    toast.success("Reflection saved locally");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-border/80 pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-1.5">
          <Badge variant="demo">Demo trend data · Non-clinical reflection</Badge>
          <h1 className="font-editorial text-3xl font-normal text-foreground sm:text-4xl">
            Progress & Rhythm
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Notice how your mood, energy, and gentle routines move over time. Built for self-trust
            and curiosity — never clinical scoring or rigid streaks.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
          {(["7", "14"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                range === r
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Past {r} days
            </button>
          ))}
        </div>
      </header>

      {/* Mood & Energy Chart */}
      <section className="surface-card p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-medium text-foreground">
              Mood & energy rhythm
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Reflects local demo history plus any check-in you save on Home
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-foreground/85">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              Emotional steadiness
            </span>
            <span className="flex items-center gap-1.5 text-foreground/85">
              <span className="h-2.5 w-2.5 rounded-full bg-sky" />
              Energy reserve
            </span>
          </div>
        </div>

        <div className="mt-6">
          <MoodEnergyChart data={chartData} />
        </div>
      </section>

      {/* Habit Consistency + Goals */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Gentle Habit Consistency */}
        <section className="surface-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial text-xl font-medium text-foreground">
              Gentle habit rhythm
            </h2>
            <Badge variant="demo">Past 7 days (demo)</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Consistency means returning gently, not chasing unbroken streaks.
          </p>

          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-[1fr_repeat(7,26px)] items-center gap-1.5 text-center text-[10px] text-muted-foreground">
              <span className="text-left">Anchor</span>
              {DAY_LABELS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            {CONSISTENCY_DEMO.map((row) => (
              <div
                key={row.name}
                className="grid grid-cols-[1fr_repeat(7,26px)] items-center gap-1.5 border-t border-border/60 pt-3"
              >
                <span className="truncate pr-2 text-xs font-medium text-foreground/90">
                  {row.name}
                </span>
                {row.days.map((done, i) => (
                  <span
                    key={`${row.name}-${i}`}
                    title={done ? "Practised" : "Rested / skipped"}
                    className={`mx-auto h-4 w-4 rounded-full transition-colors ${
                      done ? "bg-primary/80" : "border border-border bg-surface-tinted"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Goals & Milestones */}
        <section className="surface-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial text-xl font-medium text-foreground">
              Goals & milestones
            </h2>
            <span className="text-xs text-muted-foreground">Click status to update</span>
          </div>
          <ul className="mt-4 space-y-3">
            {goals.map((goal) => (
              <li
                key={goal.id}
                className="rounded-2xl border border-border bg-background/55 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{goal.title}</p>
                  <button
                    type="button"
                    onClick={() => cycleGoalStatus(goal)}
                    className="cursor-pointer"
                  >
                    <Badge
                      variant={
                        goal.status === "Milestone reached"
                          ? "confirmed"
                          : goal.status === "In rhythm"
                            ? "sky"
                            : "sunrise"
                      }
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {goal.status}
                    </Badge>
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {goal.reflection}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Intervention Reflections */}
      <section className="surface-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-medium text-foreground">
              What has genuinely helped lately
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Your lived feedback shapes future recommendations more than generic advice
            </p>
          </div>
          <Button size="sm" variant="soft" onClick={() => setShowReflectionForm((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            {showReflectionForm ? "Close" : "Log reflection"}
          </Button>
        </div>

        {showReflectionForm && (
          <form
            onSubmit={handleAddReflection}
            className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface-tinted p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              value={practice}
              onChange={(e) => setPractice(e.target.value)}
              placeholder="Practice or routine (e.g. 10-min walk)"
              className="rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
            />
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="When you used it (e.g. Mid-afternoon fog)"
              className="rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
            />
            <select
              value={helpfulness}
              onChange={(e) =>
                setHelpfulness(e.target.value as InterventionReflection["helpfulness"])
              }
              aria-label="Helpfulness"
              className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
            >
              <option value="Genuinely helpful">Genuinely helpful</option>
              <option value="Context-dependent">Context-dependent</option>
              <option value="Still testing">Still testing</option>
            </select>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What shifted or felt true for you?"
              className="rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" size="sm">
                Save reflection
              </Button>
            </div>
          </form>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {reflections.map((ref) => (
            <article
              key={ref.id}
              className="rounded-2xl border border-border bg-background/55 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    ref.helpfulness === "Genuinely helpful"
                      ? "confirmed"
                      : ref.helpfulness === "Context-dependent"
                        ? "sky"
                        : "demo"
                  }
                >
                  {ref.helpfulness}
                </Badge>
                <span className="text-[11px] text-muted-foreground">{ref.loggedAt}</span>
              </div>
              <h3 className="mt-3 font-editorial text-lg font-medium text-foreground">
                {ref.practice}
              </h3>
              <p className="mt-0.5 text-xs text-primary">{ref.context}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{ref.note}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}