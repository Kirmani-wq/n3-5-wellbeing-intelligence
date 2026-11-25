import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface ExportDataResult {
  exportedAt: string;
  downloadUrl: string | null;
  filePath: string;
  jsonContent: string;
  counts: {
    statements: number;
    checkIns: number;
    habits: number;
    goals: number;
    reflections: number;
    threads: number;
    messages: number;
    memoryItems: number;
    insights: number;
    consents: number;
  };
}

export const exportUserDataFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ExportDataResult> => {
    const { supabase, userId } = context;
    const exportedAt = new Date().toISOString();

    // Fetch all user-scoped records under RLS
    const [
      profileRes,
      preferencesRes,
      consentsRes,
      statementsRes,
      insightsRes,
      evidenceRes,
      checkInsRes,
      habitsRes,
      completionsRes,
      taskPlansRes,
      taskStepsRes,
      goalsRes,
      reflectionsRes,
      threadsRes,
      messagesRes,
      memoryRes,
      safetyEventsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
      supabase.from("consents").select("*").order("granted_at", { ascending: false }),
      supabase.from("wellbeing_statements").select("*").order("created_at", { ascending: false }),
      supabase.from("insights").select("*").order("created_at", { ascending: false }),
      supabase.from("insight_evidence").select("*").order("created_at", { ascending: false }),
      supabase.from("check_ins").select("*").order("logged_at", { ascending: false }),
      supabase.from("habits").select("*").order("created_at", { ascending: true }),
      supabase.from("habit_completions").select("*").order("completed_on", { ascending: false }),
      supabase.from("task_plans").select("*").order("updated_at", { ascending: false }),
      supabase.from("task_steps").select("*").order("position", { ascending: true }),
      supabase.from("goals").select("*").order("created_at", { ascending: false }),
      supabase.from("intervention_reflections").select("*").order("logged_at", { ascending: false }),
      supabase.from("companion_threads").select("*").order("updated_at", { ascending: false }),
      supabase.from("companion_messages").select("*").order("created_at", { ascending: true }),
      supabase.from("memory_items").select("*").order("created_at", { ascending: false }),
      supabase.from("safety_events").select("*").order("created_at", { ascending: false }),
    ]);

    const allResults = [
      profileRes,
      preferencesRes,
      consentsRes,
      statementsRes,
      insightsRes,
      evidenceRes,
      checkInsRes,
      habitsRes,
      completionsRes,
      taskPlansRes,
      taskStepsRes,
      goalsRes,
      reflectionsRes,
      threadsRes,
      messagesRes,
      memoryRes,
      safetyEventsRes,
    ];
    const failed = allResults.find((r) => r.error);
    if (failed?.error) {
      throw new Error("Could not assemble a complete personal export. Please try again.");
    }

    const bundle = {
      schemaVersion: "n35-b2c-export-v1",
      exportedAt,
      notice:
        "Personal B2C export from N3:5. Confirmed user facts and tentative AI hypotheses are explicitly labelled via their provenance fields.",
      profile: profileRes.data ?? null,
      preferences: preferencesRes.data ?? null,
      consents: consentsRes.data ?? [],
      wellbeingStatements: statementsRes.data ?? [],
      memoryItems: memoryRes.data ?? [],
      insights: insightsRes.data ?? [],
      insightEvidence: evidenceRes.data ?? [],
      checkIns: checkInsRes.data ?? [],
      habits: habitsRes.data ?? [],
      habitCompletions: completionsRes.data ?? [],
      taskPlans: taskPlansRes.data ?? [],
      taskSteps: taskStepsRes.data ?? [],
      goals: goalsRes.data ?? [],
      interventionReflections: reflectionsRes.data ?? [],
      companionThreads: threadsRes.data ?? [],
      companionMessages: messagesRes.data ?? [],
      safetyEvents: safetyEventsRes.data ?? [],
    };

    const jsonContent = JSON.stringify(bundle, null, 2);
    const stamp = exportedAt.replace(/[:.]/g, "-");
    const filePath = `${userId}/n35-export-${stamp}.json`;

    // Store private export in user-exports bucket and record data_requests row server-side
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: reqRow } = await supabaseAdmin
      .from("data_requests")
      .insert({
        user_id: userId,
        type: "export",
        status: "pending",
        file_path: filePath,
      })
      .select("id")
      .single();

    let downloadUrl: string | null = null;
    const uploadRes = await supabaseAdmin.storage
      .from("user-exports")
      .upload(filePath, new Blob([jsonContent], { type: "application/json" }), {
        contentType: "application/json",
        upsert: true,
      });

    if (!uploadRes.error) {
      const signed = await supabaseAdmin.storage
        .from("user-exports")
        .createSignedUrl(filePath, 600);
      downloadUrl = signed.data?.signedUrl ?? null;
      if (reqRow?.id) {
        await supabaseAdmin
          .from("data_requests")
          .update({ status: "completed", completed_at: new Date().toISOString() })
          .eq("id", reqRow.id);
      }
    } else if (reqRow?.id) {
      await supabaseAdmin
        .from("data_requests")
        .update({ status: "failed", completed_at: new Date().toISOString() })
        .eq("id", reqRow.id);
    }

    return {
      exportedAt,
      downloadUrl,
      filePath,
      jsonContent,
      counts: {
        statements: bundle.wellbeingStatements.length,
        checkIns: bundle.checkIns.length,
        habits: bundle.habits.length,
        goals: bundle.goals.length,
        reflections: bundle.interventionReflections.length,
        threads: bundle.companionThreads.length,
        messages: bundle.companionMessages.length,
        memoryItems: bundle.memoryItems.length,
        insights: bundle.insights.length,
        consents: bundle.consents.length,
      },
    };
  });

export interface DeleteAccountInput {
  confirmationText: string;
  currentPassword?: string;
}

export const deleteUserAccountFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: DeleteAccountInput) => {
    const confirmationText =
      typeof input?.confirmationText === "string" ? input.confirmationText.trim() : "";
    if (confirmationText !== "DELETE") {
      throw new Error('Please type DELETE to confirm permanent account removal.');
    }
    return {
      confirmationText,
      currentPassword:
        typeof input?.currentPassword === "string" ? input.currentPassword : undefined,
    };
  })
  .handler(async ({ data, context }): Promise<{ deleted: true }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Verify the caller's auth user and check whether password re-authentication is required
    const { data: userRes, error: userErr } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (userErr || !userRes?.user) {
      throw new Error("Could not verify your account for deletion.");
    }

    const authUser = userRes.user;
    const hasEmailIdentity = (authUser.identities ?? []).some((id) => id.provider === "email");

    if (hasEmailIdentity && authUser.email) {
      if (!data.currentPassword) {
        throw new Error("Please enter your current password to permanently delete your account.");
      }
      const url = process.env["SUPABASE_URL"];
      const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
      if (!url || !publishableKey) {
        throw new Error("Account verification service is unavailable.");
      }
      const verifyClient = createClient(url, publishableKey, {
        auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      });
      const { error: pwErr } = await verifyClient.auth.signInWithPassword({
        email: authUser.email,
        password: data.currentPassword,
      });
      if (pwErr) {
        throw new Error("Your current password did not match. Account was not deleted.");
      }
    }

    // Clean up all private export files in user-exports storage bucket (paginated)
    while (true) {
      const { data: batch, error: listErr } = await supabaseAdmin.storage
        .from("user-exports")
        .list(userId, { limit: 100 });
      if (listErr) {
        throw new Error("Could not clean up private export files before deletion.");
      }
      if (!batch || batch.length === 0) break;
      const paths = batch.map((f) => `${userId}/${f.name}`);
      const { error: rmErr } = await supabaseAdmin.storage.from("user-exports").remove(paths);
      if (rmErr) {
        throw new Error("Could not remove private export files before deletion.");
      }
      if (batch.length < 100) break;
    }

    // Permanently delete auth user — cascades through public.profiles to all B2C user tables
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (deleteError) {
      throw new Error("Permanent deletion failed. Please try again.");
    }

    return { deleted: true };
  });