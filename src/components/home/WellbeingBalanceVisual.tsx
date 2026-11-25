import { Badge } from "@/components/ui/badge";
import { useWellbeing } from "@/state/wellbeing-store";

const BALANCE_AXES = [
  { label: "Groundedness", descriptor: "Settled", fillClass: "stroke-primary", angle: 0, base: 78 },
  { label: "Mental Clarity", descriptor: "Clear", fillClass: "stroke-sky", angle: 90, base: 72 },
  { label: "Energy Reserve", descriptor: "Steady", fillClass: "stroke-sunrise", angle: 180, base: 68 },
  { label: "Restorative Pause", descriptor: "Building", fillClass: "stroke-lavender", angle: 270, base: 64 },
];

export function WellbeingBalanceVisual() {
  const { checkIns, habits } = useWellbeing();
  const latest = checkIns[checkIns.length - 1];
  const completedCount = habits.filter((h) => h.completed).length;

  const moodBoost = latest ? Math.round((latest.moodLevel - 3) * 8) : 0;
  const energyBoost = latest ? Math.round((latest.energyLevel - 3) * 10) : 0;
  const habitBoost = Math.min(12, completedCount * 3);

  const rings = [
    { ...BALANCE_AXES[0]!, value: Math.min(92, Math.max(42, 74 + moodBoost)), r: 64 },
    { ...BALANCE_AXES[1]!, value: Math.min(92, Math.max(42, 70 + habitBoost)), r: 55 },
    { ...BALANCE_AXES[2]!, value: Math.min(92, Math.max(38, 64 + energyBoost)), r: 46 },
    { ...BALANCE_AXES[3]!, value: Math.min(92, Math.max(44, 62 + Math.round(habitBoost / 2))), r: 37 },
  ];

  const descriptors = [
    { name: "Groundedness", tone: latest && latest.moodLevel >= 3.8 ? "Steady" : "Gentle care", dot: "bg-primary" },
    { name: "Clarity", tone: completedCount >= 2 ? "Clear focus" : "Warming up", dot: "bg-sky" },
    { name: "Energy", tone: latest && latest.energyLevel >= 3.6 ? "Balanced" : "Conserving", dot: "bg-sunrise" },
    { name: "Rest", tone: "Needs 4 p.m. buffer", dot: "bg-lavender" },
  ];

  return (
    <section className="surface-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-editorial text-xl font-medium text-foreground">Wellbeing rhythm</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Qualitative snapshot — not a score or clinical measure
          </p>
        </div>
        <Badge variant="demo">Demo</Badge>
      </div>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg viewBox="0 0 144 144" className="h-40 w-40 -rotate-90" aria-hidden="true">
            {rings.map((ring) => {
              const circumference = 2 * Math.PI * ring.r;
              const dash = (ring.value / 100) * circumference;
              return (
                <g key={ring.label}>
                  <circle
                    cx="72"
                    cy="72"
                    r={ring.r}
                    fill="none"
                    strokeWidth="5"
                    className="stroke-surface-tinted"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r={ring.r}
                    fill="none"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${circumference}`}
                    className={`${ring.fillClass} transition-all duration-700`}
                  />
                </g>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-editorial text-base font-medium text-foreground">
              {latest?.moodLabel ?? "Steady"}
            </span>
            <span className="text-[10px] tracking-wider text-muted-foreground uppercase">Today</span>
          </div>
        </div>

        <div className="w-full space-y-2.5">
          {descriptors.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 border-b border-border/60 pb-2 text-sm last:border-b-0 last:pb-0"
            >
              <span className="flex items-center gap-2 text-foreground/85">
                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                {item.name}
              </span>
              <span className="text-xs font-medium text-muted-foreground">{item.tone}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}