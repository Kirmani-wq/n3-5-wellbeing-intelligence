import { useState } from "react";
import { Badge } from "@/components/ui/badge";

interface PatternCluster {
  id: string;
  centerTop: string;
  centerBottom: string;
  contexts: string[];
  anchors: string[];
  note: string;
}

const CLUSTERS: PatternCluster[] = [
  {
    id: "load",
    centerTop: "Mental Load",
    centerBottom: "& Friction",
    contexts: ["Shorter Sleep", "Back-to-Back Calls", "Unclear Tasks"],
    anchors: ["Mindful Pause", "Earlier Wind-Down", "3-Min First Step"],
    note: "Co-occurring themes from demo notes — not a causal or clinical claim.",
  },
  {
    id: "energy",
    centerTop: "Afternoon",
    centerBottom: "Depletion",
    contexts: ["Skipped Lunch", "Sustained Noise", "Over-Committing"],
    anchors: ["10-Min Walk", "4-7-8 Breathing", "Low-Stimulation Break"],
    note: "Tentative link observed across recent demo check-ins.",
  },
];

export function PatternMindMap() {
  const [clusterId, setClusterId] = useState<string>(CLUSTERS[0]!.id);
  const cluster = CLUSTERS.find((c) => c.id === clusterId) ?? CLUSTERS[0]!;

  const ySlots = [52, 130, 208];

  return (
    <div className="surface-card flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-editorial text-lg font-medium text-foreground">Your Patterns</h2>
          <p className="text-[11px] text-muted-foreground">
            Possible contexts ↔ gentle anchors (demo)
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border bg-surface-tinted p-0.5">
          {CLUSTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setClusterId(c.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                clusterId === c.id
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.centerTop}
            </button>
          ))}
        </div>
      </div>

      <div className="my-4 w-full overflow-x-auto">
        <svg
          viewBox="0 0 500 260"
          role="img"
          aria-label="Mind map connecting possible contexts and helpful anchors"
          className="mx-auto h-auto w-full min-w-[360px]"
        >
          <defs>
            <radialGradient id="n35CenterOrb" cx="45%" cy="38%" r="62%">
              <stop offset="0%" stopColor="var(--card)" />
              <stop offset="58%" stopColor="var(--lavender-soft)" />
              <stop offset="100%" stopColor="var(--lavender)" stopOpacity="0.42" />
            </radialGradient>
          </defs>

          {/* Smooth organic curved branches left & right */}
          {ySlots.map((y, idx) => (
            <g key={`branch-${idx}`}>
              <path
                d={`M 142 ${y} C 178 ${y}, 178 130, 198 130`}
                fill="none"
                stroke="var(--lavender)"
                strokeOpacity="0.42"
                strokeWidth="1.6"
              />
              <path
                d={`M 302 130 C 322 130, 322 ${y}, 358 ${y}`}
                fill="none"
                stroke="var(--primary)"
                strokeOpacity="0.45"
                strokeWidth="1.6"
              />
            </g>
          ))}

          {/* Left context pills */}
          {cluster.contexts.map((label, idx) => {
            const y = ySlots[idx] ?? 130;
            return (
              <g key={label}>
                <rect
                  x="8"
                  y={y - 19}
                  width="134"
                  height="38"
                  rx="19"
                  fill="var(--card)"
                  stroke="var(--border)"
                  strokeWidth="1.2"
                />
                <text
                  x="75"
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="500"
                  fill="var(--foreground)"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Central glowing lavender node */}
          <circle
            cx="250"
            cy="130"
            r="63"
            fill="var(--lavender-soft)"
            fillOpacity="0.52"
          />
          <circle
            cx="250"
            cy="130"
            r="56"
            fill="url(#n35CenterOrb)"
            stroke="var(--card)"
            strokeWidth="3"
          />
          <circle
            cx="250"
            cy="130"
            r="58"
            fill="none"
            stroke="var(--lavender)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <text
            x="250"
            y="126"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="600"
            fill="var(--foreground)"
          >
            {cluster.centerTop}
          </text>
          <text
            x="250"
            y="144"
            textAnchor="middle"
            fontSize="13"
            fontWeight="500"
            fill="var(--lavender-foreground)"
          >
            {cluster.centerBottom}
          </text>

          {/* Right helpful anchor pills */}
          {cluster.anchors.map((label, idx) => {
            const y = ySlots[idx] ?? 130;
            return (
              <g key={label}>
                <rect
                  x="358"
                  y={y - 19}
                  width="134"
                  height="38"
                  rx="19"
                  fill="var(--card)"
                  stroke="var(--primary)"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <text
                  x="425"
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="500"
                  fill="var(--foreground)"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <span className="text-[11px] text-muted-foreground">{cluster.note}</span>
        <Badge variant="hypothesis">Exploratory</Badge>
      </div>
    </div>
  );
}