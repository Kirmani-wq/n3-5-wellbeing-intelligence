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
  const { safetyOpen, setSafetyOpen } = useWellbeing();
  const navigate = useNavigate();

  return (
    <Dialog open={safetyOpen} onOpenChange={setSafetyOpen}>
      <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-6 sm:p-7">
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
                <ul className="space-y-1 text-muted-foreground">
                  <li>
                    <span className="font-medium text-foreground">US & Canada:</span> Call or text{" "}
                    <span className="font-medium text-foreground">988</span> (Suicide & Crisis Lifeline)
                  </li>
                  <li>
                    <span className="font-medium text-foreground">UK:</span> Call{" "}
                    <span className="font-medium text-foreground">111</span> (NHS) or{" "}
                    <span className="font-medium text-foreground">116 123</span> (Samaritans)
                  </li>
                  <li>
                    <span className="font-medium text-foreground">EU & International:</span> Call{" "}
                    <span className="font-medium text-foreground">112</span> or visit{" "}
                    <span className="font-medium text-foreground">findahelpline.com</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface-tinted p-4 text-sm">
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="space-y-1">
                <p className="font-medium text-foreground">Your space stays private</p>
                <p className="text-muted-foreground">
                  No employer, manager, or third party has access to your private N3:5 reflections.
                  In this prototype, all notes stay locally in your browser.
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