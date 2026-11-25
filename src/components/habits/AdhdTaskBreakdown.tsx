import { useState } from "react";
import { Check, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWellbeing } from "@/state/wellbeing-store";

const PRESET_TASKS = [
  {
    title: "Reply to overdue personal emails",
    whyItFeelsHeavy: "Guilt about waiting makes the whole inbox feel larger than it is.",
    steps: [
      { text: "Open inbox and star just 2 messages that actually matter", minutes: 2 },
      { text: "Write a 2-sentence honest reply to the easiest one", minutes: 3 },
      { text: "Close inbox right after hitting send", minutes: 1 },
    ],
  },
  {
    title: "Reset workspace before tomorrow",
    whyItFeelsHeavy: "Visual clutter drains focus before you know where to begin.",
    steps: [
      { text: "Collect cups and dishes onto one tray only", minutes: 2 },
      { text: "Stack loose papers in one neat pile without sorting yet", minutes: 2 },
      { text: "Wipe desk surface and set out tomorrow's notebook", minutes: 2 },
    ],
  },
];

export function AdhdTaskBreakdown() {
  const { adhdPlan, toggleAdhdStep, addAdhdStep, setAdhdTask } = useWellbeing();
  const [newStepText, setNewStepText] = useState("");
  const [newStepMins, setNewStepMins] = useState("3");
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");

  const doneCount = adhdPlan.steps.filter((s) => s.done).length;

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepText.trim()) return;
    const mins = Number.parseInt(newStepMins, 10);
    addAdhdStep(newStepText, Number.isFinite(mins) && mins > 0 ? mins : 3);
    setNewStepText("");
    toast.success("Tiny step added");
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customTitle.trim();
    if (!clean) return;
    setAdhdTask(clean, "Broken into small starting doors so momentum comes first.", [
      { text: `Spend 2 minutes opening everything needed for "${clean}"`, minutes: 2 },
      { text: "Write or sketch the roughest possible first 3 lines", minutes: 3 },
      { text: "Pause for water and choose whether to continue or stop", minutes: 2 },
    ]);
    setCustomTitle("");
    setCustomOpen(false);
    toast.success("Created gentle micro-steps (local demo breakdown)");
  };

  return (
    <section className="surface-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="lavender">ADHD-friendly breakdown</Badge>
            <span className="text-xs text-muted-foreground">
              {doneCount} of {adhdPlan.steps.length} tiny steps done
            </span>
          </div>
          <h2 className="mt-2 font-editorial text-xl font-medium text-foreground">
            {adhdPlan.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{adhdPlan.whyItFeelsHeavy}</p>
        </div>

        <Button size="sm" variant="outline" onClick={() => setCustomOpen((o) => !o)}>
          <Sparkles className="h-3.5 w-3.5 text-lavender" />
          {customOpen ? "Close" : "Break down another task"}
        </Button>
      </div>

      {customOpen && (
        <div className="mt-4 space-y-3 rounded-2xl border border-border bg-surface-tinted p-4">
          <form onSubmit={handleCreateCustom} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Name a task that feels sticky or vague…"
              className="flex-1 rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-hidden"
            />
            <Button type="submit" size="sm">
              Generate micro-steps
            </Button>
          </form>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Or try a sample:</span>
            {PRESET_TASKS.map((preset) => (
              <button
                key={preset.title}
                type="button"
                onClick={() => {
                  setAdhdTask(preset.title, preset.whyItFeelsHeavy, preset.steps);
                  setCustomOpen(false);
                  toast.success("Loaded gentle sample breakdown");
                }}
                className="cursor-pointer rounded-full border border-border bg-card px-3 py-1 text-foreground/80 transition-colors hover:bg-primary-soft/60"
              >
                {preset.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <ul className="mt-5 space-y-2.5">
        {adhdPlan.steps.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => toggleAdhdStep(step.id)}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                step.done
                  ? "border-primary/20 bg-primary-soft/45 text-muted-foreground"
                  : "border-border bg-background/50 text-foreground hover:bg-surface-tinted"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    step.done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-transparent"
                  }`}
                >
                  <Check className="h-3 w-3" />
                </span>
                <span className={`text-sm ${step.done ? "line-through" : ""}`}>
                  <span className="mr-1.5 text-xs text-muted-foreground">{index + 1}.</span>
                  {step.text}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-surface-tinted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                ~{step.minutes} min
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAddStep} className="mt-4 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={newStepText}
          onChange={(e) => setNewStepText(e.target.value)}
          placeholder="Add one tiny 2–5 min step…"
          className="min-w-[200px] flex-1 rounded-xl border border-input bg-background/70 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-hidden"
        />
        <input
          type="number"
          min={1}
          max={25}
          value={newStepMins}
          onChange={(e) => setNewStepMins(e.target.value)}
          aria-label="Estimated minutes"
          className="w-16 rounded-xl border border-input bg-background/70 px-2.5 py-2 text-center text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
        />
        <Button type="submit" size="sm" variant="soft">
          <Plus className="h-3.5 w-3.5" />
          Add step
        </Button>
      </form>
    </section>
  );
}