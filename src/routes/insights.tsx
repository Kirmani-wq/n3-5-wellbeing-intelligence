import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Heart,
  MessageSquareText,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { PatternMindMap } from "@/components/insights/PatternMindMap";
import { MoodEnergyChart } from "@/components/progress/MoodEnergyChart";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights · N3:5" },
      {
        name: "description",
        content:
          "Explore emerging emotional and behavioural themes, possible triggers, and contextual relationships with full control to confirm or dismiss hypotheses.",
      },
      { property: "og:title", content: "Insights · N3:5" },
      {
        property: "og:description",
        content:
          "Explore emerging emotional and behavioural themes, possible triggers, and contextual relationships with full control to confirm or dismiss hypotheses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const { insights, checkIns, updateInsightStatus, updateInsightNote } = useWellbeing();
  const [activeTab, setActiveTab] = useState<string>("patterns");
  const [trendWindow, setTrendWindow] = useState<"8" | "14">("8");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "confirmed" | "dismissed">(
    "all",
  );
  const [refiningId, setRefiningId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = insights.filter((item) =>
    statusFilter === "all" ? item.status !== "dismissed" : item.status === statusFilter,
  );

  return (
    <div>
      <PageBanner
        title="Insights"
        subtitle="Understand the bigger picture"
        tabs={[
          { id: "patterns", label: "Patterns" },
          { id: "trends", label: "Trends" },
          { id: "connections", label: "Connections" },
          { id: "all", label: "All Insights" },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* PATTERNS TAB — 3-Column Composition matching 03_insights_reference.png */}
      {activeTab === "patterns" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left: Key Insights */}
            <section className="surface-card p-5 xl:col-span-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-medium text-foreground">Key Insights</h2>
                <Badge variant="demo">Demo</Badge>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  {
                    icon: Moon,
                    tint: "bg-lavender-soft text-lavender-foreground",
                    title: "Sleep & Focus",
                    body: "Shorter rest often aligns with heavier task initiation (demo).",
                  },
                  {
                    icon: Zap,
                    tint: "bg-sky-soft text-sky-foreground",
                    title: "Afternoon Load",
                    body: "Consecutive calls without buffers co-occur with evening fog.",
                  },
                  {
                    icon: Heart,
                    tint: "bg-primary-soft text-primary-soft-foreground",
                    title: "Strengths",
                    body: "Curiosity and brief walks reliably soften afternoon tension.",
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => setActiveTab("all")}
                      className="flex w-full cursor-pointer items-start gap-3 rounded-2xl border border-border bg-background/60 p-3.5 text-left transition-colors hover:bg-surface-tinted"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${card.tint}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-foreground">{card.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {card.body}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Center: Interactive Pattern Mind-Map */}
            <div className="xl:col-span-5">
              <PatternMindMap />
            </div>

            {/* Right: Insights Over Time */}
            <section className="surface-card flex flex-col justify-between p-5 xl:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-medium text-foreground">
                    Insights Over Time
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTrendWindow((w) => (w === "8" ? "14" : "8"))}
                    className="cursor-pointer rounded-full border border-border bg-background/85 px-2.5 py-0.5 text-[11px] font-medium text-foreground/85 transition-colors hover:bg-surface-tinted"
                  >
                    {trendWindow === "8" ? "Past 8 days ▾" : "Past 14 days ▾"}
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Mood
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-lavender" /> Energy
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-sky" /> Rest
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <MoodEnergyChart
                  data={trendWindow === "8" ? checkIns.slice(-8) : checkIns}
                  compact
                  narrow
                />
              </div>
            </section>
          </div>

          {/* Calm Recommendations Strip matching reference */}
          <section className="surface-card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sunrise-soft text-sunrise-foreground">
                <Star className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">Gentle suggestion to test</p>
                <p className="text-xs text-muted-foreground">
                  Try a 1-minute 4-7-8 breathing reset before starting an ambiguous afternoon task.
                </p>
              </div>
            </div>
            <Link
              to="/habits"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-primary-soft/60"
            >
              Try Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      )}

      {/* TRENDS TAB */}
      {activeTab === "trends" && (
        <section className="surface-card p-6 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-xl font-medium text-foreground">
                Mood, energy &amp; rest over time
              </h2>
              <p className="text-xs text-muted-foreground">
                Demo trend view — non-causal and non-diagnostic
              </p>
            </div>
            <Badge variant="demo">Demo sample</Badge>
          </div>
          <MoodEnergyChart data={checkIns} />
        </section>
      )}

      {/* CONNECTIONS TAB */}
      {activeTab === "connections" && (
        <div className="space-y-6">
          <PatternMindMap />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {insights
              .filter((i) => i.status !== "dismissed")
              .map((ins) => (
                <div key={ins.id} className="surface-card p-5 text-xs">
                  <span className="font-medium text-primary">{ins.theme}</span>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-foreground/90">
                    <span className="rounded-lg bg-sunrise-soft px-2.5 py-1 text-sunrise-foreground">
                      {ins.linkedTrigger}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="rounded-lg bg-lavender-soft px-2.5 py-1 text-lavender-foreground">
                      {ins.linkedResponse}
                    </span>
                  </div>
                  <p className="mt-2.5 text-muted-foreground">
                    <span className="font-medium text-foreground">Helpful anchor:</span>{" "}
                    {ins.helpfulAnchor}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ALL INSIGHTS TAB — Full Hypothesis Feedback & Provenance Controls */}
      {activeTab === "all" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "Active & Confirmed" },
                  { id: "active", label: "Awaiting review" },
                  { id: "confirmed", label: "Confirmed by you" },
                  { id: "dismissed", label: "Dismissed" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                    statusFilter === f.id
                      ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <Badge variant="hypothesis">Sample demo hypotheses · Non-causal</Badge>
          </div>

          {filtered.length === 0 ? (
            <div className="surface-card p-10 text-center">
              <p className="font-editorial text-xl text-foreground">No insights in this view</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try switching filters above to view active, confirmed, or dismissed demo observations.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filtered.map((ins) => {
            const isRefining = refiningId === ins.id;
            return (
              <article key={ins.id} className="surface-card relative p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={ins.status === "confirmed" ? "confirmed" : "hypothesis"}>
                      <Sparkles className="h-3 w-3" />
                      {ins.status === "confirmed" ? "Confirmed resonance" : ins.confidence}
                    </Badge>
                    <Badge variant="sky">{ins.theme}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">{ins.observedSpan}</span>
                </div>

                <h2 className="mt-3 font-editorial text-xl font-medium text-foreground sm:text-2xl">
                  {ins.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ins.summary}</p>

                <div className="mt-3.5 rounded-xl bg-surface-tinted px-4 py-3 text-xs leading-relaxed text-foreground/85">
                  <span className="font-medium text-foreground">Boundary note:</span>{" "}
                  {ins.nonCausalNote}
                </div>

                {ins.userNote && (
                  <div className="mt-3 rounded-xl border border-primary/20 bg-primary-soft/45 px-4 py-2.5 text-xs text-primary-soft-foreground">
                    <span className="font-medium">Your correction / note:</span> {ins.userNote}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium text-muted-foreground">
                    Provenance:
                  </span>
                  {ins.provenance.map((p) => (
                    <span
                      key={p}
                      className="rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {p}
                    </span>
                  ))}
                </div>

                {isRefining ? (
                  <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4">
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Clarify or correct how this actually feels for you…"
                      className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          updateInsightNote(ins.id, noteDraft);
                          setRefiningId(null);
                          toast.success("Your nuance was saved locally");
                        }}
                      >
                        Save note
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setRefiningId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                    {ins.status !== "confirmed" && (
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          updateInsightStatus(ins.id, "confirmed");
                          toast.success("Marked as accurate in local state");
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Feels accurate
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRefiningId(ins.id);
                        setNoteDraft(ins.userNote ?? "");
                      }}
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Correct or add nuance
                    </Button>
                    {ins.status !== "dismissed" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          updateInsightStatus(ins.id, "dismissed", "Not resonant");
                          toast("Dismissed — you can restore it anytime under Dismissed");
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                        Dismiss hypothesis
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          updateInsightStatus(ins.id, "active");
                          toast.success("Restored to active insights");
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore
                      </Button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}