import { useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function VoicePreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [simulatedListening, setSimulatedListening] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border-border bg-card p-6 sm:p-7">
        <DialogHeader className="items-center text-center">
          <Badge variant="lavender" className="mb-1">
            Voice Preview · Not Connected
          </Badge>
          <DialogTitle className="font-editorial text-2xl font-medium">
            Unhurried voice reflection
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            Future releases of N3:5 will support quiet, private voice conversations. No microphone
            audio is recorded or transmitted in this frontend prototype.
          </DialogDescription>
        </DialogHeader>

        <div className="my-5 flex flex-col items-center justify-center">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <span
              className={`absolute inset-0 rounded-full bg-primary-soft/75 transition-transform duration-1000 ${
                simulatedListening ? "animate-gentle-breathe scale-105" : "scale-95 opacity-60"
              }`}
            />
            <span
              className={`absolute inset-4 rounded-full bg-lavender-soft/80 transition-transform duration-700 ${
                simulatedListening ? "scale-100" : "scale-90 opacity-70"
              }`}
            />
            <button
              type="button"
              onClick={() => setSimulatedListening((prev) => !prev)}
              aria-label={simulatedListening ? "Pause voice preview" : "Preview voice animation"}
              className="relative z-10 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform hover:scale-105"
            >
              {simulatedListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {simulatedListening
              ? "Visual preview active — microphone stays off in prototype mode"
              : "Tap the orb to preview the calm listening state"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface-tinted p-3.5 text-xs leading-relaxed text-muted-foreground">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <Volume2 className="h-3.5 w-3.5 text-primary" />
            Designed for pacing, not speed
          </div>
          <p className="mt-1">
            Voice mode will allow natural pauses without cutting you off, with one-tap transcripts
            you can edit or erase before anything enters your wellbeing profile.
          </p>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Return to text reflection
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}