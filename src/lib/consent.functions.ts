import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  CONSENT_CATEGORIES,
  persistConsentAction,
  readCurrentConsents,
} from "@/lib/consent-service";
import type { ConsentType } from "@/lib/consent";

export const currentConsentsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(({ context }) => readCurrentConsents(context.supabase, context.userId));

export const changeConsentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { type: ConsentType; granted: boolean }) => {
    if (!CONSENT_CATEGORIES.includes(input.type) || typeof input.granted !== "boolean")
      throw new Error("Invalid consent choice.");
    return { type: input.type, granted: input.granted };
  })
  .handler(({ data, context }) =>
    persistConsentAction(context.supabase, context.userId, data.type, data.granted),
  );
