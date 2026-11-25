import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { currentConsentsFn, changeConsentFn } from "@/lib/consent.functions";
import { CONSENT_DESCRIPTIONS, type ConsentType } from "@/lib/consent";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export function CloudConsentControls({ userId }: { userId: string }) {
  const read = useServerFn(currentConsentsFn);
  const save = useServerFn(changeConsentFn);
  const cache = useQueryClient();
  const key = ["n35-consents", userId];
  const query = useQuery({ queryKey: key, queryFn: () => read(), staleTime: 0, retry: 1 });
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  async function change(type: ConsentType, granted: boolean) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await save({ data: { type, granted } });
      cache.setQueryData(key, result);
      await cache.invalidateQueries({ queryKey: ["n35-wellbeing", userId] });
      toast.success(
        granted ? "Your consent choice has been saved." : "Your consent has been revoked.",
      );
    } catch {
      toast.error("Could not save your consent choice. Please retry.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  if (query.isPending)
    return (
      <p role="status" className="py-3 text-xs text-muted-foreground">
        Loading your consent choices…
      </p>
    );
  if (query.isError)
    return (
      <div className="py-3">
        <p role="alert" className="text-xs text-muted-foreground">
          Your consent choices could not be loaded.
        </p>
        <Button size="sm" variant="outline" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </div>
    );
  const choices = [
    {
      type: "ai_processing",
      checked: query.data.state.aiProcessing,
      ...CONSENT_DESCRIPTIONS.ai_processing,
    },
    { type: "memory", checked: query.data.state.memory, ...CONSENT_DESCRIPTIONS.memory },
    { type: "insights", checked: query.data.state.insights, ...CONSENT_DESCRIPTIONS.insights },
  ] as const;
  return (
    <>
      {choices.map((choice) => (
        <div key={choice.type} className="flex items-center justify-between gap-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-foreground">{choice.title}</p>
            <p className="text-xs text-muted-foreground">{choice.description}</p>
          </div>
          <Switch
            aria-label={choice.title}
            checked={choice.checked}
            disabled={busy || query.isFetching}
            onCheckedChange={(checked) => void change(choice.type, checked)}
          />
        </div>
      ))}
      <p className="py-3 text-xs text-muted-foreground">
        Research participation is off; no research programme is available. Account storage and
        essential security records do not depend on these optional choices. No live AI model is
        connected.
      </p>
      {busy && (
        <p role="status" className="text-xs text-muted-foreground">
          Saving your choice…
        </p>
      )}
    </>
  );
}
