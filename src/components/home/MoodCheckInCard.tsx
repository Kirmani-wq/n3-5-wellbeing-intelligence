import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useWellbeing } from "@/state/wellbeing-store";
import type { MoodLabel } from "@/types/wellbeing";

const MOOD_OPTIONS: { label: MoodLabel; level: number; hint: string }[] = [
  { label: "Calm", level: 4.4, hint: "Unrushed & settled" },
  { label: "Steady", level: 3.9, hint: "Even footing" },
  { label: "Reflective", level: 3.5, hint: "Quiet & inward" },
  { label: "Stretched", level: 2.8, hint: "Full plate" },
  { label: "Drained", level: 2.2, hint: "Need gentle pace" },
];

function describeEnergy(val: number) {
  if (val >= 4.2) return "Vibrant & open";
  if (val >= 3.4) return "Steady capacity";
  if (val >= 2.5) return "Moderate — pace gently";
  return "Low reserve — protect rest";
}

export function MoodCheckInCard() {
  const { checkIns, logCheckIn } = useWellbeing();
  const latest = checkIns[checkIns.length - 1];

  const [selectedMood, setSelectedMood] = useState<MoodLabel>(latest?.moodLabel ?? "Steady");
  const [energy, setEnergy] = useState<number>(latest?.energyLevel ?? 3.7);
  const [note, setNote] = useState<string>("");
  const [savedNow, setSavedNow] = useState(false);

  const handleSave = () => {
    const moodObj = MOOD_OPTIONS.find((m) => m.label === selectedMood) ?? MOOD_OPTIONS[1]!;
    logCheckIn(selectedMood, moodObj.level, energy, note);
    setNote("");
    setSavedNow(true);
    toast.success("Today's check-in updated in local demo state");
    window.setTimeout(() => setSavedNow(false), 2600);
  };

  return (
    <section className="surface-card p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-editorial text-xl font-medium text-foreground">How does today feel?</h2>
        <span className="text-xs text-muted-foreground">Local check-in</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Current mood">
        {MOOD_OPTIONS.map((option) => {
          const active = selectedMood === option.label;
          return (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelectedMood(option.label)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "border-primary/40 bg-primary-soft text-primary-soft-foreground shadow-2xs"
                  : "border-border bg-card text-foreground/75 hover:bg-surface-tinted hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground/85">Energy reserve</span>
          <span className="text-muted-foreground">{describeEnergy(energy)}</span>
        </div>
        <Slider
          value={[energy]}
          min={1}
          max={5}
          step={0.1}
          onValueChange={(vals) => {
            const next = vals[0];
            if (next !== undefined) setEnergy(next);
          }}
          aria-label="Energy reserve"
        />
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional one-line context (e.g. quiet morning, heavy afternoon)…"
          className="w-full rounded-xl border border-input bg-background/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary/50 focus:outline-hidden"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            Updates your Rhythm & Progress charts locally
          </span>
          <Button size="sm" onClick={handleSave}>
            {savedNow ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Saved
              </>
            ) : (
              "Save check-in"
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}