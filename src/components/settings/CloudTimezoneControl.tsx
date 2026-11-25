import { useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { saveTimezoneFn } from "@/lib/profile-preferences.functions";
import { COMMON_TIMEZONE_OPTIONS, normalizeTimezone } from "@/lib/timezone";

export function CloudTimezoneControl({ userId, timezone }: { userId: string; timezone: string }) {
  const save = useServerFn(saveTimezoneFn);
  const cache = useQueryClient();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const current = normalizeTimezone(timezone);
  const options = Array.from(new Set([current, ...COMMON_TIMEZONE_OPTIONS]));
  return (
    <div>
      <label htmlFor="profile-timezone" className="block text-xs font-medium text-foreground/85">
        Timezone
      </label>
      <select
        id="profile-timezone"
        value={current}
        disabled={busy}
        className="mt-2 rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground"
        onChange={async (event) => {
          if (pending.current) return;
          pending.current = true;
          setBusy(true);
          try {
            await save({ data: { timezone: event.target.value } });
            await cache.invalidateQueries({ queryKey: ["n35-wellbeing", userId] });
            toast.success("Timezone saved. Your daily records use this calendar day.");
          } catch {
            toast.error("Could not save your timezone. Please retry.");
          } finally {
            pending.current = false;
            setBusy(false);
          }
        }}
      >
        {options.map((zone) => (
          <option key={zone} value={zone}>
            {zone}
          </option>
        ))}
      </select>
    </div>
  );
}
