import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Compass,
  Heart,
  Lightbulb,
  Pencil,
  Plus,
  Shield,
  Sparkles,
  Star,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { WELLBEING_DIMENSIONS } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { LotusOrb } from "@/components/layout/N35Mark";
import { MoodEnergyChart } from "@/components/progress/MoodEnergyChart";
import type { DimensionId } from "@/types/wellbeing";

export const Route = createFileRoute("/wellbeing")({
  head: () => ({
    meta: [
      { title: "My Wellbeing Profile · N3:5" },
      {
        name: "description",
        content:
          "Your editable eight-dimension personal wellbeing profile separating confirmed truths from tentative AI hypotheses.",
      },
      { property: "og:title", content: "My Wellbeing Profile · N3:5" },
      {
        property: "og:description",
        content:
          "Your editable eight-dimension personal wellbeing profile separating confirmed truths from tentative AI hypotheses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyWellbeingPage,
});

function coverageLabel(count: number) {
  if (count >= 3) return { label: "Well articulated", variant: "confirmed" as const };
  if (count === 2) return { label: "Developing", variant: "sky" as const };
  return { label: "Early notes", variant: "demo" as const };
}

const DIMENSION_ICONS: Record<DimensionId, { icon: typeof Heart; tint: string }> = {
  experiences: { icon: Heart, tint: "bg-sky-soft text-sky-foreground" },
  "functional-impact": { icon: Zap, tint: "bg-sunrise-soft text-sunrise-foreground" },
  "context-triggers": { icon: Compass, tint: "bg-primary-soft text-primary-soft-foreground" },
  "behavioural-patterns": { icon: Brain, tint: "bg-lavender-soft text-lavender-foreground" },
  "emotional-patterns": { icon: Heart, tint: "bg-lavender-soft text-lavender-foreground" },
  "personal-strengths": { icon: Star, tint: "bg-lavender-soft text-lavender-foreground" },
  "intervention-response": { icon: Shield, tint: "bg-primary-soft text-primary-soft-foreground" },
  "goals-preferences": { icon: Target, tint: "bg-primary-soft text-primary-soft-foreground" },
};

const DIMENSION_SNIPPETS: Record<DimensionId, string> = {
  experiences: "Leadership season, quiet mornings",
  "functional-impact": "Task initiation under heavy load",
  "context-triggers": "Back-to-back calls, unclear tasks",
  "behavioural-patterns": "Tidying buffer, Tuesday over-commit",
  "emotional-patterns": "Late-day sensory fatigue cues",
  "personal-strengths": "Curiosity, empathy, creative clarity",
  "intervention-response": "Unplugged walks, 3-min starts",
  "goals-preferences": "3 p.m. buffer, candid reflection",
};

function MyWellbeingPage() {
  const {
    preferences,
    statements,
    checkIns,
    insights,
    addStatement,
    updateStatement,
    confirmHypothesis,
    dismissStatement,
  } = useWellbeing();

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [graphWindow, setGraphWindow] = useState<"14" | "7">("14");
  const [selectedDim, setSelectedDim] = useState<DimensionId>("experiences");
  const [sourceFilter, setSourceFilter] = useState<"all" | "confirmed" | "hypothesis">("all");
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const activeDimension =
    WELLBEING_DIMENSIONS.find((d) => d.id === selectedDim) ?? WELLBEING_DIMENSIONS[0]!;

  const confirmedTotal = statements.filter((s) => s.source === "confirmed").length;
  const hypothesisTotal = statements.filter((s) => s.source === "hypothesis").length;

  const dimStatements = statements.filter(
    (s) =>
      s.dimensionId === selectedDim &&
      (sourceFilter === "all" || s.source === sourceFilter),
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    addStatement(selectedDim, newText);
    setNewText("");
    toast.success(`Added confirmed note to ${activeDimension.title}`);
  };

  return (
    <div>
      <PageBanner
        title="My Wellbeing"
        subtitle="A deeper look at you"
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "dimensions", label: "All Dimensions" },
          { id: "patterns", label: "Patterns" },
          { id: "preferences", label: "Preferences" },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* OVERVIEW TAB — matches 02_my_wellbeing_reference.png */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Unified Profile Halo + 8-Dimension 4x2 Grid */}
          <section className="surface-card p-6 sm:p-7">
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
              {/* Profile Medallion */}
              <div className="flex flex-col items-center text-center lg:col-span-3">
                <LotusOrb size="lg" />
                <h2 className="mt-4 font-editorial text-xl font-medium text-foreground">
                  {preferences.displayName.trim() || "Your profile"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Local Demo Profile · {confirmedTotal} confirmed
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 rounded-full"
                  onClick={() => setActiveTab("dimensions")}
                >
                  Edit Profile
                </Button>
              </div>

              {/* Your Eight Dimensions 4x2 Grid */}
              <div className="lg:col-span-9">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-medium text-foreground">
                    Your Eight Dimensions
                  </h2>
                  <div className="flex items-center gap-2">
                    <Badge variant="confirmed">{confirmedTotal} confirmed</Badge>
                    <Badge variant="hypothesis">{hypothesisTotal} AI hypotheses</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {WELLBEING_DIMENSIONS.map((dim) => {
                    const meta = DIMENSION_ICONS[dim.id];
                    const Icon = meta.icon;
                    const hypoCount = statements.filter(
                      (s) => s.dimensionId === dim.id && s.source === "hypothesis",
                    ).length;

                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => {
                          setSelectedDim(dim.id);
                          setActiveTab("dimensions");
                        }}
                        className="group cursor-pointer rounded-2xl border border-border bg-background/55 p-3.5 text-left transition-all hover:border-primary/35 hover:bg-card hover:shadow-2xs"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${meta.tint}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground">{dim.title}</p>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                              {DIMENSION_SNIPPETS[dim.id]}
                            </p>
                            {hypoCount > 0 && (
                              <span className="mt-1.5 inline-block rounded-full bg-lavender-soft px-2 py-0.5 text-[10px] font-medium text-lavender-foreground">
                                {hypoCount} to review
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Row: Wellbeing Graph + Lavender Quick Insights */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="surface-card p-6 lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-lg font-medium text-foreground">
                    Your Wellbeing Graph
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Mood, energy &amp; calm rhythm (demo history)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="demo">Demo</Badge>
                  <button
                    type="button"
                    onClick={() => setGraphWindow((w) => (w === "14" ? "7" : "14"))}
                    className="cursor-pointer rounded-full border border-border bg-background/85 px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:bg-surface-tinted"
                  >
                    {graphWindow === "14" ? "Past 14 days ▾" : "Past 7 days ▾"}
                  </button>
                </div>
              </div>
              <MoodEnergyChart
                data={graphWindow === "7" ? checkIns.slice(-7) : checkIns}
                compact
              />
            </section>

            <section className="surface-lavender-aura flex flex-col justify-between p-6 lg:col-span-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sunrise-soft text-sunrise-foreground">
                    <Lightbulb className="h-4 w-4" />
                  </span>
                  <h2 className="font-editorial text-lg font-medium text-foreground">
                    Quick Insights
                  </h2>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/90">
                  {insights[0]
                    ? `${insights[0].title}.`
                    : "No insights yet — add a few statements across your eight dimensions or log check-ins to surface gentle observations."}
                </p>
                {insights[0]?.nonCausalNote && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {insights[0].nonCausalNote}
                  </p>
                )}
              </div>
              <div className="mt-5">
                <Link
                  to="/insights"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-primary-soft/60"
                >
                  View Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ALL DIMENSIONS TAB — Full Interactive 8-Dimension Editable Dossier */}
      {activeTab === "dimensions" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="confirmed">{confirmedTotal} confirmed by you</Badge>
              <Badge variant="hypothesis">{hypothesisTotal} AI hypotheses</Badge>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
              {(
                [
                  { id: "all", label: "All notes" },
                  { id: "confirmed", label: "Confirmed" },
                  { id: "hypothesis", label: "AI Hypotheses" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    sourceFilter === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dimension Rail */}
        <aside className="lg:col-span-4">
          <div className="surface-card p-3 sm:p-4">
            <p className="px-2 pb-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              Eight Dimensions · Qualitative Coverage
            </p>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {WELLBEING_DIMENSIONS.map((dim) => {
                const count = statements.filter((s) => s.dimensionId === dim.id).length;
                const hypoCount = statements.filter(
                  (s) => s.dimensionId === dim.id && s.source === "hypothesis",
                ).length;
                const cov = coverageLabel(count);
                const active = dim.id === selectedDim;

                return (
                  <li key={dim.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDim(dim.id);
                        setEditingId(null);
                      }}
                      className={`w-full cursor-pointer rounded-xl border px-3.5 py-3 text-left transition-all ${
                        active
                          ? "border-primary/35 bg-primary-soft/65 shadow-2xs"
                          : "border-transparent bg-transparent hover:bg-surface-tinted"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{dim.title}</span>
                        <span className="text-[11px] text-muted-foreground">{count}</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-muted-foreground">{cov.label}</span>
                        {hypoCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-lavender-soft px-2 py-0.5 text-[10px] font-medium text-lavender-foreground">
                            {hypoCount} to review
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Active Dimension Workspace */}
        <section className="space-y-5 lg:col-span-8">
          <div className="surface-card p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-foreground">
                  {activeDimension.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{activeDimension.subtitle}</p>
              </div>
              <Badge
                variant={
                  coverageLabel(statements.filter((s) => s.dimensionId === selectedDim).length)
                    .variant
                }
              >
                {coverageLabel(statements.filter((s) => s.dimensionId === selectedDim).length).label}
              </Badge>
            </div>

            {/* Add your own statement */}
            <form onSubmit={handleAdd} className="mt-5 rounded-2xl border border-border bg-surface-tinted/75 p-4">
              <label
                htmlFor="new-dimension-statement"
                className="block text-xs font-medium text-foreground/85"
              >
                {activeDimension.guidingPrompt}
              </label>
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="new-dimension-statement"
                  type="text"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Add a personal note in your own words…"
                  className="flex-1 rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-hidden"
                />
                <Button type="submit" size="sm" className="h-10 shrink-0 px-4">
                  <Plus className="h-4 w-4" />
                  Add confirmed note
                </Button>
              </div>
            </form>

            {/* Statements list */}
            <div className="mt-6 space-y-3.5">
              {dimStatements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-background/50 p-8 text-center">
                  <p className="font-editorial text-lg text-foreground">
                    Nothing under this filter yet
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Switch back to "All notes" or add a statement above in your own words.
                  </p>
                </div>
              ) : (
                dimStatements.map((item) => {
                  const isEditing = editingId === item.id;
                  const isHypothesis = item.source === "hypothesis";

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                        isHypothesis
                          ? "border-lavender/30 bg-lavender-soft/35"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant={isHypothesis ? "hypothesis" : "confirmed"}>
                          {isHypothesis ? (
                            <>
                              <Sparkles className="h-3 w-3" />
                              AI Hypothesis · Needs your review
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              Confirmed by you
                            </>
                          )}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">{item.provenance}</span>
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-2.5">
                          <textarea
                            rows={2}
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full resize-none rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                updateStatement(item.id, editingText);
                                setEditingId(null);
                                toast.success("Updated & confirmed in your profile");
                              }}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Save as confirmed
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-3 text-sm leading-relaxed text-foreground">{item.text}</p>
                          <div className="mt-3.5 flex flex-wrap items-center gap-2">
                            {isHypothesis && (
                              <Button
                                size="sm"
                                variant="soft"
                                onClick={() => {
                                  confirmHypothesis(item.id);
                                  toast.success("Hypothesis confirmed as part of your profile");
                                }}
                              >
                                <Check className="h-3.5 w-3.5" />
                                Confirm as true for me
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingId(item.id);
                                setEditingText(item.text);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit wording
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                dismissStatement(item.id);
                                toast("Removed from local profile");
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {isHypothesis ? "Dismiss" : "Remove"}
                            </Button>
                          </div>
                        </>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>
        </div>
      )}

      {/* PATTERNS TAB */}
      {activeTab === "patterns" && (
        <div className="surface-card p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-medium text-foreground">
                Confirmed &amp; emerging patterns in your profile
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Observations drawn from your Behavioural, Emotional, and Context dimensions (demo)
              </p>
            </div>
            <Link to="/insights">
              <Button size="sm" variant="soft" className="rounded-full">
                Open full Insights workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {statements
              .filter((s) =>
                ["context-triggers", "behavioural-patterns", "emotional-patterns"].includes(
                  s.dimensionId,
                ),
              )
              .map((st) => (
                <div key={st.id} className="rounded-2xl border border-border bg-background/55 p-4">
                  <Badge variant={st.source === "confirmed" ? "confirmed" : "hypothesis"}>
                    {st.source === "confirmed" ? "Confirmed" : "AI Hypothesis"}
                  </Badge>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground">{st.text}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">{st.provenance}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* PREFERENCES TAB */}
      {activeTab === "preferences" && (
        <div className="surface-card p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-medium text-foreground">
                Your Goals &amp; Companion Preferences
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Current tone: <span className="font-medium text-foreground">{preferences.companionStyle}</span>{" "}
                · Cadence: <span className="font-medium text-foreground">{preferences.checkInCadence}</span>
              </p>
            </div>
            <Link to="/settings">
              <Button size="sm" variant="outline" className="rounded-full">
                Adjust in Settings
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {statements
              .filter((s) => s.dimensionId === "goals-preferences")
              .map((st) => (
                <div key={st.id} className="rounded-2xl border border-border bg-background/55 p-4">
                  <Badge variant="confirmed">Confirmed by you</Badge>
                  <p className="mt-2 text-sm text-foreground">{st.text}</p>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}