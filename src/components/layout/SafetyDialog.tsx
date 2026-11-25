import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCrisisResources,
  normalizeRegionCode,
  REGION_SELECTOR_OPTIONS,
} from "@/lib/crisis-resources";
import { saveSafetyRegionFn } from "@/lib/profile-preferences.functions";
import { useAuth } from "@/state/auth-store";
import { HeartHandshake, Phone, ShieldCheck, Wind } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWellbeing } from "@/state/wellbeing-store";

export function SafetyDialog() {
  const { safetyOpen, setSafetyOpen, safetyNotice, preferences, mode, updatePreferences } =
    useWellbeing();
  const { user } = useAuth();
  const saveRegion = useServerFn(saveSafetyRegionFn);
  const cache = useQueryClient();
  const [region, setRegion] = useState(normalizeRegionCode(preferences.safetyRegion));
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRegion(normalizeRegionCode(preferences.safetyRegion));
  }, [preferences.safetyRegion]);
  const resources = getCrisisResources(region);
  const navigate = useNavigate();

  return (
    <Dialog open={safetyOpen} onOpenChange={setSafetyOpen}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-3xl border-border bg-card p-6 sm:p-7">
        <DialogHeader className="space-y-2 text-left">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary-soft-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Safety, Support & Clear Boundaries
          </div>
          <DialogTitle className="font-editorial text-2xl font-medium text-foreground">
            Human support comes first
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            N3:5 is a personal wellbeing reflection tool — not a therapist, medical provider, or
            crisis service. It does not diagnose conditions or replace qualified human care.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-3">
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div className="space-y-2 text-sm">
                <p className="font-medium text-foreground">
                  If you feel unsafe, overwhelmed, or in immediate distress:
                </p>
                {safetyNotice && (
                  <p className="whitespace-pre-line text-muted-foreground">
                    {safetyNotice.split("\n")[0]}
                  </p>
                )}
                <p className="font-medium text-foreground">{resources.emergencyGuidance}</p>
                <label htmlFor="safety-region" className="block text-xs text-muted-foreground">
                  Country / region (optional, chosen by you)
                </label>
                <select
                  id="safety-region"
                  value={region}
                  disabled={busy}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground"
                  onChange={async (event) => {
                    const next = normalizeRegionCode(event.target.value);
                    if (mode === "demo") {
                      setRegion(next);
                      updatePreferences({ safetyRegion: next });
                      return;
                    }
                    setBusy(true);
                    try {
                      await saveRegion({ data: { region: next } });
                      setRegion(next);
                      if (user)
                        await cache.invalidateQueries({ queryKey: ["n35-wellbeing", user.id] });
                    } catch {
                      toast.error("Could not save your support region. Please retry.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {REGION_SELECTOR_OPTIONS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ul className="space-y-2 text-muted-foreground">
                  {resources.services.map((service) => (
                    <li key={service.name}>
                      <span className="font-medium text-foreground">{service.name}:</span>{" "}
                      {service.contact} ({service.availability}). {service.notes}{" "}
                      <a
                        href={service.officialSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        Source
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={resources.globalDirectoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      Find A Helpline — global directory
                    </a>
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground">
                  If you can, ask a trusted person nearby to stay with you. Keyword screening is a
                  limited safety net, not a clinical risk assessment.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface-tinted p-4 text-sm">
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="space-y-1">
                <p className="font-medium text-foreground">Your space stays private</p>
                <p className="text-muted-foreground">
                  No employer, manager, or third party has access to your private N3:5 reflections.{" "}
                  {mode === "demo"
                    ? "In demo mode, notes stay locally in your browser."
                    : "Signed-in notes are stored privately in your account."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button
            variant="soft"
            onClick={() => {
              setSafetyOpen(false);
              navigate({ to: "/habits" });
            }}
          >
            <Wind className="h-4 w-4" />
            Open a grounding exercise
          </Button>
          <Button variant="outline" onClick={() => setSafetyOpen(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
