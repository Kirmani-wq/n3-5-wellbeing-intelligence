import { useState } from "react";
import type { DailyCheckIn } from "@/types/wellbeing";

function qualitativeLevel(val: number) {
  if (val >= 4.1) return "Calm / High";
  if (val >= 3.3) return "Steady";
  if (val >= 2.6) return "Stretched";
  return "Low reserve";
}

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  const first = points[0]!;
  if (points.length === 1) return `M ${first.x} ${first.y}`;
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function MoodEnergyChart({
  data,
  showThirdSeries = true,
  compact = false,
  narrow = false,
}: {
  data: DailyCheckIn[];
  showThirdSeries?: boolean;
  compact?: boolean;
  narrow?: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, data.length - 1));

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-foreground">No check-ins recorded yet</p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Log a gentle mood and energy check-in on Home to see your personal rhythm take shape over
          time.
        </p>
      </div>
    );
  }

  const width = narrow ? 360 : 760;
  const height = narrow ? 195 : compact ? 210 : 250;
  const padLeft = narrow ? 56 : 56;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (idx: number) =>
    data.length <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (data.length - 1)) * plotW;
  const toY = (val: number) => {
    const clamped = Math.min(4.8, Math.max(1.2, val));
    return padTop + ((4.8 - clamped) / (4.8 - 1.2)) * plotH;
  };

  const moodPts = data.map((d, i) => ({ x: toX(i), y: toY(d.moodLevel) }));
  const energyPts = data.map((d, i) => ({ x: toX(i), y: toY(d.energyLevel) }));
  const restPts = data.map((d, i) => ({
    x: toX(i),
    y: toY(Math.min(4.6, Math.max(1.6, (d.moodLevel + d.energyLevel) / 2 - 0.35 + ((i % 3) * 0.14)))),
  }));

  const moodLine = buildSmoothPath(moodPts);
  const energyLine = buildSmoothPath(energyPts);
  const restLine = buildSmoothPath(restPts);
  const baselineY = padTop + plotH;

  const moodArea =
    moodPts.length > 1
      ? `${moodLine} L ${moodPts[moodPts.length - 1]!.x.toFixed(1)} ${baselineY} L ${moodPts[0]!.x.toFixed(1)} ${baselineY} Z`
      : "";

  const safeIdx = Math.min(activeIdx, Math.max(0, data.length - 1));
  const activeRow = data[safeIdx];
  const activeMoodPt = moodPts[safeIdx];
  const activeEnergyPt = energyPts[safeIdx];

  const yTicks = [
    { val: 4.2, label: "Calm" },
    { val: 3.2, label: "Steady" },
    { val: 2.2, label: "Low" },
  ];

  return (
    <div className="space-y-4">
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Mood and energy rhythm chart over recent days"
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="n35MoodGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines */}
          {yTicks.map((tick) => {
            const y = toY(tick.val);
            return (
              <g key={tick.label}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 5"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 12}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--muted-foreground)"
                  fontSize="11"
                >
                  {tick.label}
                </text>
              </g>
            );
          })}

          {/* Soft area under mood line */}
          {moodArea && <path d={moodArea} fill="url(#n35MoodGradient)" />}

          {/* Active day vertical guide */}
          {activeMoodPt && (
            <line
              x1={activeMoodPt.x}
              x2={activeMoodPt.x}
              y1={padTop}
              y2={baselineY}
              stroke="var(--primary)"
              strokeOpacity="0.28"
              strokeDasharray="3 3"
            />
          )}

          {/* Rest / calm powder-blue curve */}
          {showThirdSeries && (
            <path
              d={restLine}
              fill="none"
              stroke="var(--chart-3)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          )}

          {/* Energy lavender curve */}
          <path
            d={energyLine}
            fill="none"
            stroke="var(--chart-2)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Mood solid curve */}
          <path
            d={moodLine}
            fill="none"
            stroke="var(--chart-1)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Interactive points & X labels */}
          {data.map((row, idx) => {
            const mp = moodPts[idx]!;
            const ep = energyPts[idx]!;
            const isSelected = idx === safeIdx;
            const showLabel = narrow
              ? idx === 0 || idx === data.length - 1 || idx === Math.floor(data.length / 2)
              : data.length <= 7 || idx === 0 || idx === data.length - 1 || idx % 2 === 0;

            return (
              <g key={row.id}>
                {showLabel && (
                  <text
                    x={mp.x}
                    y={height - 10}
                    textAnchor="middle"
                    fill={isSelected ? "var(--foreground)" : "var(--muted-foreground)"}
                    fontWeight={isSelected ? "600" : "400"}
                    fontSize="11"
                  >
                    {row.dateLabel}
                  </text>
                )}
                {showThirdSeries && (
                  <circle
                    cx={restPts[idx]!.x}
                    cy={restPts[idx]!.y}
                    r={isSelected ? 4 : 2.5}
                    fill="var(--card)"
                    stroke="var(--chart-3)"
                    strokeWidth="1.8"
                  />
                )}
                <circle
                  cx={ep.x}
                  cy={ep.y}
                  r={isSelected ? 4.5 : 2.8}
                  fill="var(--card)"
                  stroke="var(--chart-2)"
                  strokeWidth="2"
                />
                <circle
                  cx={mp.x}
                  cy={mp.y}
                  r={isSelected ? 5.5 : 3.2}
                  fill={isSelected ? "var(--chart-1)" : "var(--card)"}
                  stroke="var(--chart-1)"
                  strokeWidth="2"
                />
                {/* Wide transparent hit column */}
                <rect
                  x={mp.x - plotW / Math.max(2, data.length * 2)}
                  y={padTop}
                  width={plotW / Math.max(1, data.length)}
                  height={plotH + padBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Quiet detail strip for selected day */}
      {activeRow && activeMoodPt && activeEnergyPt && (
        <div className="flex flex-col justify-between gap-2 rounded-2xl border border-border/80 bg-surface-tinted/75 px-4 py-3 text-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-foreground">
              {activeRow.dateLabel} · {activeRow.moodLabel}
            </span>
            <span className="text-muted-foreground">
              Steadiness: <span className="text-foreground">{qualitativeLevel(activeRow.moodLevel)}</span>
            </span>
            <span className="text-muted-foreground">
              Energy: <span className="text-foreground">{qualitativeLevel(activeRow.energyLevel)}</span>
            </span>
          </div>
          <p className="italic text-muted-foreground">"{activeRow.note}"</p>
        </div>
      )}
    </div>
  );
}