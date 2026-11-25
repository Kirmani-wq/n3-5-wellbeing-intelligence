import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeTimezone } from "@/lib/timezone";
import { normalizeRegionCode } from "@/lib/crisis-resources";

export const saveTimezoneFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { timezone: string }) => ({
    timezone: normalizeTimezone(input.timezone),
  }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ timezone: data.timezone })
      .eq("id", context.userId);
    if (error) throw new Error("Could not save your timezone. Please retry.");
    return { timezone: data.timezone };
  });

export const saveSafetyRegionFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { region: string }) => ({ region: normalizeRegionCode(input.region) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("user_preferences")
      .update({ safety_region: data.region })
      .eq("user_id", context.userId);
    if (error) throw new Error("Could not save your support region. Please retry.");
    return data;
  });
