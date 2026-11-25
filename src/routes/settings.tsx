import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Download,
  HeartHandshake,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UserPreferences } from "@/types/wellbeing";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings & Privacy · N3:5" },
      {
        name: "description",
        content:
          "Manage privacy boundaries, consent, memory controls, personal preferences, and prototype data controls in N3:5.",
      },
      { property: "og:title", content: "Settings & Privacy · N3:5" },
      {
        property: "og:description",
        content:
          "Manage privacy boundaries, consent, memory controls, personal preferences, and prototype data controls in N3:5.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const {
    preferences,
    updatePreferences,
    clearAiHypotheses,
    resetDemoState,
    setSafetyOpen,
    statements,
    insights,
    habits,
  } = useWellbeing();

  const [nameInput, setNameInput] = useState(preferences.displayName);
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const exportPreview = JSON.stringify(
    {
      notice: "N3:5 Frontend Prototype — Local Demo Export Preview",
      profileStatements: statements.length,
      insights: insights.length,
      dailyHabits: habits.length,
      preferences,
    },
    null,
    2,
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-2 border-b border-border/80 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="demo">Frontend prototype · Local controls only</Badge>
          <Badge variant="confirmed">No backend or account connected</Badge>
        </div>
        <h1 className="font-editorial text-3xl font-normal text-foreground sm:text-4xl">
          Settings & Privacy
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Clear consent, transparent memory controls, and strict personal boundaries. Controls
          marked <span className="font-medium text-foreground">Prototype</span> demonstrate the
          intended experience locally before backend services are connected.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left 7 cols */}
        <div className="space-y-7 lg:col-span-7">
          {/* Consent & Wellbeing Memory */}
          <section className="surface-card p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-medium text-foreground">
                Consent & memory controls
              </h2>
              <Badge variant="demo">Local state</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Decide how N3:5 remembers your reflections and proposes tentative hypotheses.
            </p>

            <div className="mt-5 divide-y divide-border/70">
              <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Remember confirmed profile notes
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Lets AI Companion hold context you have explicitly approved.
                  </p>
                </div>
                <Switch
                  checked={preferences.rememberReflections}
                  onCheckedChange={(checked) => {
                    updatePreferences({ rememberReflections: checked });
                    toast.success("Memory preference updated locally");
                  }}
                  aria-label="Remember confirmed profile notes"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Allow tentative AI hypotheses
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Surface clearly labelled patterns for you to confirm, refine, or dismiss.
                  </p>
                </div>
                <Switch
                  checked={preferences.allowAiHypotheses}
                  onCheckedChange={(checked) => {
                    updatePreferences({ allowAiHypotheses: checked });
                    toast.success("Hypothesis preference updated locally");
                  }}
                  aria-label="Allow tentative AI hypotheses"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Pause pattern learning temporarily
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Chat freely without adding new observations to Insights or My Wellbeing.
                  </p>
                </div>
                <Switch
                  checked={preferences.pauseLearning}
                  onCheckedChange={(checked) => {
                    updatePreferences({ pauseLearning: checked });
                    toast(checked ? "Pattern learning paused locally" : "Pattern learning resumed");
                  }}
                  aria-label="Pause pattern learning temporarily"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Crisis-aware safety signposting
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Always keep human crisis support visible and clear of clinical claims.
                  </p>
                </div>
                <Switch
                  checked={preferences.sensitiveTopicGuard}
                  onCheckedChange={(checked) =>
                    updatePreferences({ sensitiveTopicGuard: checked })
                  }
                  aria-label="Crisis-aware safety signposting"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  clearAiHypotheses();
                  toast.success("Cleared all unconfirmed AI hypotheses from My Wellbeing");
                }}
              >
                Clear unconfirmed AI hypotheses
              </Button>
            </div>
          </section>

          {/* Personal Preferences */}
          <section className="surface-card p-6 sm:p-7">
            <h2 className="font-editorial text-xl font-medium text-foreground">
              Personal preferences
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="display-name"
                  className="block text-xs font-medium text-foreground/85"
                >
                  Preferred name in greetings
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="display-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="max-w-xs flex-1 rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                  />
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      const clean = nameInput.trim();
                      if (!clean) return;
                      updatePreferences({ displayName: clean });
                      toast.success(`Greeting updated to ${clean}`);
                    }}
                  >
                    Save name
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-foreground/85">AI Companion tone</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    ["Warm & Socratic", "Concise & Practical", "Gentle & Grounding"] as const
                  ).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => {
                        updatePreferences({ companionStyle: style });
                        toast.success(`Companion style set to ${style}`);
                      }}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        preferences.companionStyle === style
                          ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-foreground/85">Check-in cadence</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    ["Morning & evening", "Once daily", "Only when I open N3:5"] as UserPreferences["checkInCadence"][]
                  ).map((cadence) => (
                    <button
                      key={cadence}
                      type="button"
                      onClick={() => {
                        updatePreferences({ checkInCadence: cadence });
                        toast.success(`Cadence updated to ${cadence}`);
                      }}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        preferences.checkInCadence === cadence
                          ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {cadence}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right 5 cols */}
        <div className="space-y-7 lg:col-span-5">
          {/* Privacy & Boundaries Promise */}
          <section className="rounded-3xl border border-primary/20 bg-primary-soft/45 p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="space-y-2">
                <h2 className="font-editorial text-xl font-medium text-foreground">
                  Our privacy commitment
                </h2>
                <ul className="space-y-2 text-xs leading-relaxed text-foreground/85">
                  <li className="flex items-start gap-2">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    No employer, HR team, or organisation will ever have access to your private
                    conversations.
                  </li>
                  <li className="flex items-start gap-2">
                    <HeartHandshake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    N3:5 makes no medical or psychological diagnoses and clearly surfaces human care
                    when needed.
                  </li>
                </ul>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => setSafetyOpen(true)}
                >
                  Open safety & support guide
                </Button>
              </div>
            </div>
          </section>

          {/* Account Placeholder */}
          <section className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <UserCircle2 className="h-5 w-5 text-primary" />
                <h2 className="font-editorial text-lg font-medium text-foreground">Account</h2>
              </div>
              <Badge variant="demo">Prototype · Not connected</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Sign-in, cloud sync, and subscription management are intentionally omitted in this
              visual prototype phase. You are exploring a local personal demo session as{" "}
              <span className="font-medium text-foreground">{preferences.displayName}</span>.
            </p>
          </section>

          {/* Data Controls (Prototype) */}
          <section className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-lg font-medium text-foreground">Data controls</h2>
              <Badge variant="demo">Prototype</Badge>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Preview your local export format, restore the original demo dataset, or test the
              deletion flow locally.
            </p>

            <div className="mt-4 space-y-2.5">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => setExportOpen(true)}
              >
                <Download className="h-4 w-4 text-primary" />
                Preview personal data export (JSON)
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  resetDemoState();
                  setNameInput("Elena");
                  toast.success("Restored original N3:5 demo dataset");
                }}
              >
                <RotateCcw className="h-4 w-4 text-sky" />
                Reset prototype to default demo data
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-destructive hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Delete local prototype data…
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* Export Preview Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="font-editorial text-xl font-medium">
              Personal data export preview
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Prototype preview of your local browser state. No server request is made.
            </DialogDescription>
          </DialogHeader>
          <pre className="max-h-64 overflow-auto rounded-2xl border border-border bg-surface-tinted p-4 text-xs text-foreground">
            {exportPreview}
          </pre>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                navigator.clipboard?.writeText(exportPreview);
                toast.success("Copied JSON preview to clipboard");
              }}
            >
              Copy JSON
            </Button>
            <Button size="sm" variant="outline" onClick={() => setExportOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md rounded-3xl border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="font-editorial text-xl font-medium">
              Clear local prototype data?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              In the connected product, this permanently deletes your account and reflections. In
              this prototype, it clears your browser edits and restores the clean demo slate.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                resetDemoState();
                setNameInput("Elena");
                setDeleteOpen(false);
                toast("Local edits cleared and demo prototype reset");
              }}
            >
              Clear local edits
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}