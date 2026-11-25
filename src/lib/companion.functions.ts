import { readCurrentConsents } from "@/lib/consent-service";
import { immediateSafetyReply, deliverSafetyFirst } from "@/lib/safety-delivery";
import { normalizeRegionCode } from "@/lib/crisis-resources";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  generateCompanionStubReply,
  sanitizeCompanionOutput,
  screenSafetyLevel,
} from "@/lib/safety";

export interface CompanionTurnInput {
  threadId?: string;
  content: string;
  threadTitle?: string;
}

export interface CompanionTurnResult {
  threadId: string;
  userMessage: {
    id: string;
    role: "user";
    content: string;
    createdAt: string;
    safetyFlag: "none" | "concern" | "crisis";
  };
  assistantMessage: {
    id: string;
    role: "assistant" | "system_safety";
    content: string;
    observationTag: string | null;
    createdAt: string;
    safetyFlag: "none" | "concern" | "crisis";
  };
  safetyTriggered: boolean;
  consentBlocked: boolean;
  contextCount: number;
  persisted: boolean;
}

export const companionTurnFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CompanionTurnInput) => {
    const content = typeof input?.content === "string" ? input.content.trim() : "";
    if (!content) throw new Error("Please enter a reflection before sending.");
    if (content.length > 4000) throw new Error("Reflections must be 4,000 characters or fewer.");
    return {
      content,
      ...(input.threadId ? { threadId: input.threadId.trim() } : {}),
      ...(input.threadTitle ? { threadTitle: input.threadTitle.trim().slice(0, 80) } : {}),
    };
  })
  .handler(async ({ data, context }): Promise<CompanionTurnResult> => {
    const { supabase, userId } = context;
    const screen = screenSafetyLevel(data.content);
    // Screen before any database access; support remains available even if preference reads fail.
    let region = "GLOBAL";
    let style = "Warm & Socratic";
    let paused = false;
    try {
      const pref = await supabase
        .from("user_preferences")
        .select("companion_style, pause_learning, safety_region")
        .eq("user_id", userId)
        .maybeSingle();
      if (pref.error && !immediateSafetyReply(data.content))
        throw new Error("Could not verify your preferences.");
      region = normalizeRegionCode(pref.data?.safety_region);
      style = pref.data?.companion_style ?? style;
      paused = pref.data?.pause_learning ?? false;
    } catch {
      if (!immediateSafetyReply(data.content))
        throw new Error("Could not verify your preferences. Please retry.");
    }
    const safetyReply = immediateSafetyReply(data.content, region);
    const ensureThread = async () => {
      if (data.threadId) {
        const row = await supabase
          .from("companion_threads")
          .select("id")
          .eq("id", data.threadId)
          .eq("user_id", userId)
          .maybeSingle();
        if (row.error || !row.data)
          throw new Error("That reflection thread could not be found in your account.");
        return row.data.id;
      }
      const row = await supabase
        .from("companion_threads")
        .insert({
          user_id: userId,
          title: data.threadTitle || data.content.slice(0, 42),
          topic_tag: "Reflection",
        })
        .select("id")
        .single();
      if (row.error || !row.data) throw new Error("Unable to create a private reflection thread.");
      return row.data.id;
    };
    const persist = async (
      reply: string,
      tag: string,
      role: "assistant" | "system_safety",
      consentBlocked: boolean,
      contextCount: number,
    ): Promise<CompanionTurnResult> => {
      const threadId = await ensureThread();
      // Classified/system writes are privileged only after authenticated parent ownership is verified.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const userRow = await supabaseAdmin
        .from("companion_messages")
        .insert({
          thread_id: threadId,
          user_id: userId,
          role: "user",
          content: data.content,
          safety_flag: screen.level,
        })
        .select("id, content, created_at, safety_flag")
        .single();
      if (userRow.error || !userRow.data) throw new Error("Unable to save your reflection.");
      const replyRow = await supabaseAdmin
        .from("companion_messages")
        .insert({
          thread_id: threadId,
          user_id: userId,
          role,
          content: reply,
          observation_tag: tag,
          safety_flag: screen.level,
        })
        .select("id, content, observation_tag, created_at, safety_flag")
        .single();
      if (replyRow.error || !replyRow.data) throw new Error("Unable to save companion reply.");
      // Metadata-only best effort. Neither logging nor updated_at can suppress safety guidance.
      try {
        if (screen.level !== "none")
          await supabaseAdmin.from("safety_events").insert({
            user_id: userId,
            message_id: userRow.data.id,
            level: screen.level,
            action_taken:
              role === "system_safety" ? "human_support_returned" : "gentle_boundary_signposted",
          });
        await supabase
          .from("companion_threads")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", threadId)
          .eq("user_id", userId);
      } catch {
        /* Non-critical metadata only. */
      }
      return {
        threadId,
        userMessage: {
          id: userRow.data.id,
          role: "user",
          content: userRow.data.content,
          createdAt: userRow.data.created_at,
          safetyFlag: userRow.data.safety_flag,
        },
        assistantMessage: {
          id: replyRow.data.id,
          role,
          content: replyRow.data.content,
          observationTag: replyRow.data.observation_tag,
          createdAt: replyRow.data.created_at,
          safetyFlag: replyRow.data.safety_flag,
        },
        safetyTriggered: role === "system_safety",
        consentBlocked,
        contextCount,
        persisted: true,
      };
    };
    if (safetyReply) {
      const delivery = await deliverSafetyFirst(safetyReply, () =>
        persist(safetyReply, "Human support resources", "system_safety", false, 0),
      );
      if (delivery.result) return delivery.result;
      const createdAt = new Date().toISOString();
      return {
        threadId: data.threadId ?? "",
        userMessage: {
          id: crypto.randomUUID(),
          role: "user",
          content: data.content,
          createdAt,
          safetyFlag: screen.level,
        },
        assistantMessage: {
          id: crypto.randomUUID(),
          role: "system_safety",
          content: delivery.reply,
          observationTag: "Human support · not saved",
          createdAt,
          safetyFlag: screen.level,
        },
        safetyTriggered: true,
        consentBlocked: false,
        contextCount: 0,
        persisted: false,
      };
    }
    // Authoritative uncached consent, not preference mirrors. No optional context when either category is off.
    const first = await readCurrentConsents(supabase, userId);
    let memoryCount = 0;
    let statementCount = 0;
    if (first.state.aiProcessing && first.state.memory && !paused) {
      const [memory, statements] = await Promise.all([
        supabase
          .from("memory_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("approved", true)
          .eq("dismissed", false),
        supabase
          .from("wellbeing_statements")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("provenance", "user_confirmed")
          .eq("status", "active"),
      ]);
      if (memory.error || statements.error)
        throw new Error("Could not verify approved context. Please retry.");
      memoryCount = memory.count ?? 0;
      statementCount = statements.count ?? 0;
    }
    // Re-read after context queries so an intervening revocation wins before stub processing.
    const current = await readCurrentConsents(supabase, userId);
    if (!current.state.aiProcessing)
      return persist(
        "Your note is saved privately. AI Companion replies are currently paused by your privacy settings — you can re-enable them anytime under Settings & Privacy.",
        "Consent boundary",
        "assistant",
        true,
        0,
      );
    if (!current.state.memory || paused) {
      memoryCount = 0;
      statementCount = 0;
    }
    const stub = generateCompanionStubReply({
      userText: data.content,
      companionStyle: style,
      approvedMemoryCount: memoryCount,
      confirmedStatementCount: statementCount,
      safetyConcern: screen.level === "concern",
      safetyRegion: region,
    });
    return persist(
      sanitizeCompanionOutput(stub.content).content,
      stub.observationTag,
      "assistant",
      false,
      memoryCount + statementCount,
    );
  });
