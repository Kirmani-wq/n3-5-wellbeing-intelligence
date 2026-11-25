import { useState } from "react";
import { WELLBEING_DIMENSIONS } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import type { DimensionId } from "@/types/wellbeing";

const SHORT_AXIS_LABELS: Record<DimensionId, [string, string?]> = {
  experiences: ["Experiences"],
  "functional-impact": ["Functional", "impact"],
  "context-triggers": ["Context"],
  "behavioural-patterns": ["Behaviour"],
  "emotional-patterns": ["Emotional", "patterns"],
  "personal-strengths": ["Strengths"],
  "intervention-response": ["Intervention", "response"],
  "goals-preferences": ["Goals &", "preferences"],
};

const AXIS_DOT_TONE: Record<DimensionId, string> = {
  experiences: "var(--sky)",
  "functional-impact": "var(--lavender)",
  "context-triggers": "var(--lavender)",
  "behavioural-patterns": "var(--lavender)",
  "emotional-patterns": "var(--lavender)",
  "personal-strengths": "var(--primary)",
  "intervention-response": "var(--lavender)",
  "goals-preferences": "var(--sky)",
};

export function WellbeingRadarChart({ compact = false }: { compact?: boolean }) {
  const { statements } = useWellbeing();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const cx = 160;
  const cy = 148;
  const maxR = 88;
  const levels = [0.28, 0.52, 0.76, 1];

  const scores = WELLBEING_DIMENSIONS.map((dim) => {
    const dimItems = statements.filter((s) => s.dimensionId === dim.id);
    const confirmed = dimItems.filter((s) => s.source === "confirmed").length;
    // Qualitative visual coverage radius (0.45..0.92), never a clinical score
    const ratio = Math.min(0.92, 0.44 + dimItems.length * 0.14 + confirmed * 0.05);
    return { dim, count: dimItems.length, confirmed, ratio };
  });

  const getPoint = (idx: number, radiusRatio: number) => {
    const angle = (Math.PI * 2 * idx) / WELLBEING_DIMENSIONS.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * radiusRatio,
      y: cy + Math.sin(angle) * maxR * radiusRatio,
    };
  };

  const polygonPoints = scores
    .map((s, idx) => {
      const p = getPoint(idx, s.ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const active = scores[selectedIdx] ?? scores[0]!;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 320 296"
        role="img"
        aria-label="Eight-dimension personal wellbeing coverage radar"
        className={compact ? "h-[240px] w-full max-w-[300px]" : "h-[265px] w-full max-w-[320px]"}
      >
        {/* Concentric octagonal webs */}
        {levels.map((lvl) => {
          const pts = WELLBEING_DIMENSIONS.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(" ");
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
              strokeOpacity="0.85"
            />
          );
        })}

        {/* Radial spokes */}
        {WELLBEING_DIMENSIONS.map((dim, idx) => {
          const end = getPoint(idx, 1);
          return (
            <line
              key={dim.id}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="var(--border)"
              strokeWidth="0.9"
              strokeOpacity="0.7"
            />
          );
        })}

        {/* Sage translucent wellbeing polygon */}
        <polygon
          points={polygonPoints}
          fill="var(--primary)"
          fillOpacity="0.16"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Interactive vertices & axis labels */}
        {scores.map((s, idx) => {
          const p = getPoint(idx, s.ratio);
          const labelP = getPoint(idx, 1.24);
          const isSelected = idx === selectedIdx;
          const lines = SHORT_AXIS_LABELS[s.dim.id];
          const anchor =
            Math.abs(labelP.x - cx) < 18 ? "middle" : labelP.x > cx ? "start" : "end";

          return (
            <g
              key={s.dim.id}
              className="cursor-pointer"
              onMouseEnter={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isSelected ? 5 : 3.2}
                fill={isSelected ? "var(--primary)" : "var(--card)"}
                stroke="var(--primary)"
                strokeWidth="2"
              />
              <circle
                cx={anchor === "start" ? labelP.x - 8 : anchor === "end" ? labelP.x + 8 : labelP.x - 38}
                cy={labelP.y - 3}
                r="3.2"
                fill={AXIS_DOT_TONE[s.dim.id]}
                fillOpacity={isSelected ? "0.95" : "0.62"}
              />
              <text
                x={labelP.x}
                y={labelP.y}
                textAnchor={anchor}
                fontSize="10.5"
                fontWeight={isSelected ? "600" : "500"}
                fill={isSelected ? "var(--foreground)" : "var(--muted-foreground)"}
              >
                <tspan x={labelP.x} dy="0">
                  {lines[0]}
                </tspan>
                {lines[1] && (
                  <tspan x={labelP.x} dy="12">
                    {lines[1]}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="mt-1 text-center text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">{active.dim.title}:</span>{" "}
        {active.confirmed} confirmed {active.confirmed === 1 ? "note" : "notes"} ·{" "}
        {active.count - active.confirmed} AI{" "}
        {active.count - active.confirmed === 1 ? "hypothesis" : "hypotheses"}
      </p>
    </div>
  );
}