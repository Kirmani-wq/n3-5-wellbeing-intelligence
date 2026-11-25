import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, CheckCircle2, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { WELLBEING_DIMENSIONS } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

function MyWellbeingPage() {
  const { statements, addStatement, updateStatement, confirmHypothesis, dismissStatement } =
    useWellbeing();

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
    <div className="space-y-7">
      {/* Header & Provenance Legend */}
      <header className="flex flex-col justify-between gap-4 border-b border-border/80 pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="demo">Demo profile · Editable locally</Badge>
            <Badge variant="confirmed">{confirmedTotal} confirmed by you</Badge>
            <Badge variant="hypothesis">{hypothesisTotal} AI hypotheses</Badge>
          </div>
          <h1 className="font-editorial text-3xl font-normal text-foreground sm:text-4xl">
            My Wellbeing
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            A living, user-owned portrait across eight personal dimensions — never a clinical chart
            or diagnostic score. Confirm, rewrite, or remove anything at any time.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-card p-1">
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
      </header>

      {/* Eight-Dimension Layout */}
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
  );
}