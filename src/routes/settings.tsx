import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Brain,
  Check,
  Download,
  HeartHandshake,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { deleteUserAccountFn, exportUserDataFn } from "@/lib/privacy.functions";
import { useAuth } from "@/state/auth-store";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UserPreferences } from "@/types/wellbeing";
import { CloudConsentControls } from "@/components/settings/CloudConsentControls";
import { CloudTimezoneControl } from "@/components/settings/CloudTimezoneControl";
import { AppearanceSetting } from "@/components/layout/AppearanceProvider";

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
  const { user, isEmailUser, signOut } = useAuth();
  const runExport = useServerFn(exportUserDataFn);
  const runDeleteAccount = useServerFn(deleteUserAccountFn);
  const {
    mode,
    preferences,
    updatePreferences,
    clearAiHypotheses,
    resetDemoState,
    setSafetyOpen,
    statements,
    insights,
    habits,
    memoryItems,
    addMemoryItem,
    approveMemoryItem,
    dismissMemoryItem,
  } = useWellbeing();

  const [nameInput, setNameInput] = useState(preferences.displayName);
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [newMemoryDraft, setNewMemoryDraft] = useState("");
  const [exportBusy, setExportBusy] = useState(false);
  const [cloudExportResult, setCloudExportResult] = useState<{
    exportedAt: string;
    downloadUrl: string | null;
    jsonContent: string;
  } | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    setNameInput(preferences.displayName);
  }, [preferences.displayName]);

  const approvedMemories = memoryItems.filter((m) => m.approved);
  const pendingMemories = memoryItems.filter((m) => !m.approved);

  const exportPreview = JSON.stringify(
    {
      notice:
        mode === "cloud"
          ? "N3:5 Private Wellbeing Account Export"
          : "N3:5 Frontend Prototype — Local Demo Export Preview",
      profileStatements: statements.length,
      insights: insights.length,
      dailyHabits: habits.length,
      approvedMemories: approvedMemories.length,
      preferences,
    },
    null,
    2,
  );

  async function handleCloudExport() {
    setExportBusy(true);
    try {
      const res = await runExport();
      setCloudExportResult(res);
      setExportOpen(true);
      const blob = new Blob([res.jsonContent], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `n35-wellbeing-export-${res.exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Your private wellbeing archive has been exported.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not export data.");
    } finally {
      setExportBusy(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 8) {
      toast.error("Enter your current password and a new password of at least 8 characters.");
      return;
    }
    setPasswordBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      } as Parameters<typeof supabase.auth.updateUser>[0]);
      if (error) {
        toast.error(error.message);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated.");
    } finally {
      setPasswordBusy(false);
    }
  }

  async function handlePermanentAccountDelete() {
    if (deleteConfirmText.trim() !== "DELETE") {
      toast.error("Please type DELETE to confirm permanent removal.");
      return;
    }
    setDeleteBusy(true);
    try {
      await runDeleteAccount({
        data: {
          confirmationText: deleteConfirmText.trim(),
          ...(isEmailUser ? { currentPassword: deletePassword } : {}),
        },
      });
      setDeleteOpen(false);
      toast.success("Your account and all personal records have been permanently deleted.");
      await signOut();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete account.");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <PageBanner
        title="Settings & Privacy"
        subtitle="Consent, memory controls, and clear boundaries"
        showHeart={false}
      />

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left 7 cols */}
        <div className="space-y-7 lg:col-span-7">
          {/* Consent & Wellbeing Memory */}
          <section className="surface-card p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-medium text-foreground">
                Consent & memory controls
              </h2>
              <Badge variant={mode === "cloud" ? "confirmed" : "demo"}>
                {mode === "cloud" ? "Saved to your account" : "Local state"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Decide how N3:5 remembers your reflections and proposes tentative hypotheses.
            </p>

            <div className="mt-5 divide-y divide-border/70">
              {mode === "cloud" && user && <CloudConsentControls userId={user.id} />}
              {mode === "demo" && (
                <>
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
                </>
              )}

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
                    toast(
                      checked
                        ? mode === "cloud"
                          ? "Pattern learning paused"
                          : "Pattern learning paused locally"
                        : "Pattern learning resumed",
                    );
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
                  onCheckedChange={(checked) => updatePreferences({ sensitiveTopicGuard: checked })}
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

          {/* User-Approved Long-Term Memory (Signed-in Cloud Mode) */}
          {mode === "cloud" && (
            <section className="surface-card space-y-4 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  <h2 className="font-editorial text-xl font-medium text-foreground">
                    Approved long-term memory
                  </h2>
                </div>
                <Badge variant="confirmed">{approvedMemories.length} approved</Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Only memory items you explicitly save or approve can inform future AI Companion
                sessions. You can add, approve, or remove items at any time.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMemoryDraft.trim()) return;
                  addMemoryItem(newMemoryDraft.trim());
                  setNewMemoryDraft("");
                  toast.success("Saved to approved long-term memory.");
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newMemoryDraft}
                  onChange={(e) => setNewMemoryDraft(e.target.value)}
                  placeholder="e.g. Short morning walks help me settle before work"
                  className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                />
                <Button type="submit" size="sm" variant="soft">
                  <Plus className="h-3.5 w-3.5" />
                  Save
                </Button>
              </form>

              {pendingMemories.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Suggested for review ({pendingMemories.length})
                  </p>
                  {pendingMemories.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-accent-lavender/40 bg-accent-lavender-soft/30 p-3.5"
                    >
                      <p className="text-xs leading-relaxed text-foreground">{item.content}</p>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label="Approve memory"
                          onClick={() => {
                            approveMemoryItem(item.id);
                            toast.success("Memory approved.");
                          }}
                          className="cursor-pointer rounded-lg bg-primary-soft p-1.5 text-primary hover:opacity-90"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Dismiss memory"
                          onClick={() => {
                            dismissMemoryItem(item.id);
                            toast("Suggestion dismissed.");
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {approvedMemories.length > 0 ? (
                <ul className="space-y-2">
                  {approvedMemories.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-border/80 bg-surface-tinted/50 px-3.5 py-2.5"
                    >
                      <span className="text-xs leading-relaxed text-foreground">
                        {item.content}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove memory"
                        onClick={() => {
                          dismissMemoryItem(item.id);
                          toast("Removed from approved memory.");
                        }}
                        className="shrink-0 cursor-pointer rounded-lg p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No approved memory items yet. Save one above or directly from a Companion reply.
                </p>
              )}
            </section>
          )}

          {/* Personal Preferences */}
          <section className="surface-card p-6 sm:p-7">
            <h2 className="font-editorial text-xl font-medium text-foreground">
              Personal preferences
            </h2>

            <div className="mt-5 space-y-5">
              <AppearanceSetting />
              {mode === "cloud" && user && (
                <CloudTimezoneControl userId={user.id} timezone={preferences.timezone ?? "UTC"} />
              )}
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
                    placeholder="Enter your first name (optional)"
                    className="max-w-xs flex-1 rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                  />
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      const clean = nameInput.trim();
                      updatePreferences({ displayName: clean });
                      toast.success(
                        clean ? `Greeting updated to ${clean}` : "Greeting reset to neutral",
                      );
                    }}
                  >
                    Save name
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-foreground/85">AI Companion tone</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["Warm & Socratic", "Concise & Practical", "Gentle & Grounding"] as const).map(
                    (style) => (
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
                    ),
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-foreground/85">Check-in cadence</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      "Morning & evening",
                      "Once daily",
                      "Only when I open N3:5",
                    ] as UserPreferences["checkInCadence"][]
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

          {/* Account */}
          <section className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <UserCircle2 className="h-5 w-5 text-primary" />
                <h2 className="font-editorial text-lg font-medium text-foreground">Account</h2>
              </div>
              <Badge variant={mode === "cloud" ? "confirmed" : "demo"}>
                {mode === "cloud" ? "Private account" : "Demo mode"}
              </Badge>
            </div>
            {user ? (
              <div className="mt-3 space-y-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Signed in as <span className="font-medium text-foreground">{user.email}</span>.
                  Your personal records are isolated with per-user database access controls. No live
                  AI model is connected yet.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full justify-center"
                  onClick={() => void signOut()}
                >
                  <LogOut className="h-4 w-4 text-primary" />
                  Sign out
                </Button>

                {isEmailUser && (
                  <form
                    onSubmit={(e) => void handleChangePassword(e)}
                    className="space-y-2.5 border-t border-border/70 pt-4"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <KeyRound className="h-3.5 w-3.5 text-primary" />
                      Change password
                    </p>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      autoComplete="current-password"
                      className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary/50 focus:outline-hidden"
                    />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (at least 8 characters)"
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary/50 focus:outline-hidden"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      variant="soft"
                      disabled={passwordBusy}
                      className="w-full"
                    >
                      {passwordBusy ? "Updating…" : "Update password"}
                    </Button>
                  </form>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  You are currently browsing local Demo Mode. Sign in or create a private account to
                  save your own wellbeing profile, check-ins, habits, and reflections securely. Demo
                  entries are never migrated automatically.
                </p>
                <Link to="/auth" className="block">
                  <Button size="sm" className="w-full">
                    <LogIn className="h-4 w-4" />
                    Sign in / Create account
                  </Button>
                </Link>
              </div>
            )}
          </section>

          {/* Data Controls */}
          <section className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-lg font-medium text-foreground">Data controls</h2>
              <Badge variant={mode === "cloud" ? "confirmed" : "demo"}>
                {mode === "cloud" ? "Live account" : "Prototype"}
              </Badge>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {mode === "cloud"
                ? "Download a full JSON archive of your private wellbeing records or permanently delete your account and all stored data."
                : "Preview your local export format, restore the original demo dataset, or test the deletion flow locally."}
            </p>

            <div className="mt-4 space-y-2.5">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                disabled={exportBusy}
                onClick={() => {
                  if (mode === "cloud") {
                    void handleCloudExport();
                  } else {
                    setExportOpen(true);
                  }
                }}
              >
                <Download className="h-4 w-4 text-primary" />
                {mode === "cloud"
                  ? exportBusy
                    ? "Preparing JSON export…"
                    : "Export my wellbeing data (JSON)"
                  : "Preview personal data export (JSON)"}
              </Button>
              {mode === "demo" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => {
                    resetDemoState();
                    setNameInput("");
                    toast.success("Restored original N3:5 demo dataset");
                  }}
                >
                  <RotateCcw className="h-4 w-4 text-sky" />
                  Reset prototype to default demo data
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-destructive hover:text-destructive"
                onClick={() => {
                  setDeleteConfirmText("");
                  setDeletePassword("");
                  setDeleteOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
                {mode === "cloud"
                  ? "Permanently delete account & data…"
                  : "Delete local prototype data…"}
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
              {mode === "cloud" ? "Personal data export ready" : "Personal data export preview"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {mode === "cloud"
                ? "Your complete private archive was downloaded as JSON and saved to your private export storage with a short-lived link."
                : "Prototype preview of your local browser state. No server request is made."}
            </DialogDescription>
          </DialogHeader>
          <pre className="max-h-64 overflow-auto rounded-2xl border border-border bg-surface-tinted p-4 text-xs text-foreground">
            {mode === "cloud" && cloudExportResult ? cloudExportResult.jsonContent : exportPreview}
          </pre>
          <div className="flex justify-end gap-2">
            {mode === "cloud" && cloudExportResult?.downloadUrl ? (
              <a
                href={cloudExportResult.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground"
              >
                Open signed JSON link
              </a>
            ) : (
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
            )}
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
              {mode === "cloud"
                ? "Permanently delete your account?"
                : "Clear local prototype data?"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {mode === "cloud"
                ? "This permanently deletes your account, wellbeing statements, check-ins, habits, goals, companion threads, memory items, and private exports. This cannot be undone."
                : "In Demo Mode, this clears your browser edits and restores the clean demo slate."}
            </DialogDescription>
          </DialogHeader>
          {mode === "cloud" ? (
            <div className="mt-3 space-y-3">
              <div>
                <label
                  htmlFor="delete-confirm-input"
                  className="block text-xs font-medium text-foreground/85"
                >
                  Type <span className="font-semibold">DELETE</span> to confirm
                </label>
                <input
                  id="delete-confirm-input"
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-destructive/60 focus:outline-hidden"
                />
              </div>
              {isEmailUser && (
                <div>
                  <label
                    htmlFor="delete-password-input"
                    className="block text-xs font-medium text-foreground/85"
                  >
                    Current password
                  </label>
                  <input
                    id="delete-password-input"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-destructive/60 focus:outline-hidden"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteOpen(false)}
                  disabled={deleteBusy}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteBusy || deleteConfirmText.trim() !== "DELETE"}
                  onClick={() => void handlePermanentAccountDelete()}
                >
                  {deleteBusy ? "Deleting…" : "Delete permanently"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  resetDemoState();
                  setNameInput("");
                  setDeleteOpen(false);
                  toast("Local edits cleared and demo prototype reset");
                }}
              >
                Clear local edits
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
