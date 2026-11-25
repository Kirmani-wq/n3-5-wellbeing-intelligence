import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  CRISIS_ESCALATION_REPLY,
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
}

export const companionTurnFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CompanionTurnInput) => {
    const content = typeof input?.content === "string" ? input.content.trim() : "";
    if (!content) {
      throw new Error("Please enter a reflection before sending.");
    }
    if (content.length > 4000) {
      throw new Error("Reflections must be 4,000 characters or fewer.");
    }
    return {
      threadId: typeof input.threadId === "string" && input.threadId.trim() ? input.threadId.trim() : undefined,
      content,
      threadTitle: typeof input.threadTitle === "string" ? input.threadTitle.trim().slice(0, 80) : undefined,
    };
  })
  .handler(async ({ data, context }): Promise<CompanionTurnResult> => {
    const { supabase, userId } = context;

    // 1. Ensure thread exists and belongs to the authenticated user (enforced by RLS)
    let threadId = data.threadId;
    if (threadId) {
      const { data: existingThread, error: threadCheckError } = await supabase
        .from("companion_threads")
        .select("id")
        .eq("id", threadId)
        .maybeSingle();
      if (threadCheckError || !existingThread) {
        throw new Error("That reflection thread could not be found in your account.");
      }
    }

    if (!threadId) {
      const derivedTitle =
        data.threadTitle ||
        (data.content.length > 42 ? `${data.content.slice(0, 39)}…` : data.content);
      const { data: createdThread, error: createThreadError } = await supabase
        .from("companion_threads")
        .insert({
          user_id: userId,
          title: derivedTitle,
          topic_tag: "Reflection",
        })
        .select("id")
        .single();

      if (createThreadError || !createdThread) {
        throw new Error("Unable to create a private reflection thread.");
      }
      threadId = createdThread.id;
    }

    // 2. Load user preferences and latest AI processing / memory consent state
    const [prefsRes, aiConsentRes, memoryConsentRes] = await Promise.all([
      supabase
        .from("user_preferences")
        .select("companion_style, remember_reflections, pause_learning, sensitive_topic_guard")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("consents")
        .select("granted")
        .eq("user_id", userId)
        .eq("consent_type", "ai_processing")
        .order("granted_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("consents")
        .select("granted")
        .eq("user_id", userId)
        .eq("consent_type", "memory")
        .order("granted_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (prefsRes.error || aiConsentRes.error || memoryConsentRes.error) {
      throw new Error("Could not verify your privacy preferences. Please try again.");
    }
    const prefs = prefsRes.data;
    const latestAiConsent = aiConsentRes.data;
    const latestMemoryConsent = memoryConsentRes.data;

    // 3. Server-side safety screen BEFORE any AI or stub processing
    const safetyResult = screenSafetyLevel(data.content);

    // 4. Persist user's message
    const { data: userMsg, error: userMsgError } = await supabase
      .from("companion_messages")
      .insert({
        thread_id: threadId,
        user_id: userId,
        role: "user",
        content: data.content,
        safety_flag: safetyResult.level,
      })
      .select("id, content, created_at, safety_flag")
      .single();

    if (userMsgError || !userMsg) {
      throw new Error("Unable to save your reflection.");
    }

    // 5. Crisis path: skip model/stub entirely, log metadata-only safety event, return crisis escalation
    if (safetyResult.level === "crisis") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("safety_events").insert({
        user_id: userId,
        message_id: userMsg.id,
        level: "crisis",
        action_taken: "crisis_escalation_returned",
      });

      const { data: safetyMsg, error: safetyMsgError } = await supabase
        .from("companion_messages")
        .insert({
          thread_id: threadId,
          user_id: userId,
          role: "system_safety",
          content: CRISIS_ESCALATION_REPLY,
          observation_tag: "Human support resources",
          safety_flag: "crisis",
        })
        .select("id, content, observation_tag, created_at, safety_flag")
        .single();

      if (safetyMsgError || !safetyMsg) {
        throw new Error("Unable to deliver safety support message.");
      }

      await supabase
        .from("companion_threads")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", threadId);

      return {
        threadId,
        userMessage: {
          id: userMsg.id,
          role: "user",
          content: userMsg.content,
          createdAt: userMsg.created_at,
          safetyFlag: userMsg.safety_flag,
        },
        assistantMessage: {
          id: safetyMsg.id,
          role: "system_safety",
          content: safetyMsg.content,
          observationTag: safetyMsg.observation_tag,
          createdAt: safetyMsg.created_at,
          safetyFlag: safetyMsg.safety_flag,
        },
        safetyTriggered: true,
        consentBlocked: false,
        contextCount: 0,
      };
    }

    // Log elevated concern without copying message content
    if (safetyResult.level === "concern") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("safety_events").insert({
        user_id: userId,
        message_id: userMsg.id,
        level: "concern",
        action_taken: "gentle_boundary_signposted",
      });
    }

    // 6. Consent gate: respect revoked AI processing consent
    const aiAllowed = latestAiConsent?.granted === true;
    if (!aiAllowed) {
      const { data: noticeMsg, error: noticeError } = await supabase
        .from("companion_messages")
        .insert({
          thread_id: threadId,
          user_id: userId,
          role: "assistant",
          content:
            "Your note is saved privately. AI Companion replies are currently paused by your privacy settings — you can re-enable them anytime under Settings & Privacy.",
          observation_tag: "Consent boundary",
          safety_flag: "none",
        })
        .select("id, content, observation_tag, created_at, safety_flag")
        .single();

      if (noticeError || !noticeMsg) {
        throw new Error("Unable to save response notice.");
      }

      return {
        threadId,
        userMessage: {
          id: userMsg.id,
          role: "user",
          content: userMsg.content,
          createdAt: userMsg.created_at,
          safetyFlag: userMsg.safety_flag,
        },
        assistantMessage: {
          id: noticeMsg.id,
          role: "assistant",
          content: noticeMsg.content,
          observationTag: noticeMsg.observation_tag,
          createdAt: noticeMsg.created_at,
          safetyFlag: noticeMsg.safety_flag,
        },
        safetyTriggered: false,
        consentBlocked: true,
        contextCount: 0,
      };
    }

    // 7. Build context strictly from user-approved memory & user-confirmed statements (NEVER unapproved hypotheses)
    const memoryAllowed =
      (prefs?.remember_reflections ?? false) &&
      !(prefs?.pause_learning ?? false) &&
      latestMemoryConsent?.granted === true;

    let approvedMemoryCount = 0;
    let confirmedStatementCount = 0;

    if (memoryAllowed) {
      const [memRes, stmtRes] = await Promise.all([
        supabase
          .from("memory_items")
          .select("id", { count: "exact", head: true })
          .eq("approved", true)
          .eq("dismissed", false),
        supabase
          .from("wellbeing_statements")
          .select("id", { count: "exact", head: true })
          .eq("provenance", "user_confirmed")
          .eq("status", "active"),
      ]);
      if (!memRes.error && !stmtRes.error) {
        approvedMemoryCount = memRes.count ?? 0;
        confirmedStatementCount = stmtRes.count ?? 0;
      }
    }

    // 8. Generate reply (Phase 3 server-side stub; Phase 5 connects Lovable AI Gateway upon explicit approval)
    const stub = generateCompanionStubReply({
      userText: data.content,
      companionStyle: prefs?.companion_style ?? "Warm & Socratic",
      approvedMemoryCount,
      confirmedStatementCount,
      safetyConcern: safetyResult.level === "concern",
    });

    // 9. Non-diagnosis / non-causation output guard
    const guarded = sanitizeCompanionOutput(stub.content);

    const { data: replyMsg, error: replyError } = await supabase
      .from("companion_messages")
      .insert({
        thread_id: threadId,
        user_id: userId,
        role: "assistant",
        content: guarded.content,
        observation_tag: stub.observationTag,
        safety_flag: safetyResult.level,
      })
      .select("id, content, observation_tag, created_at, safety_flag")
      .single();

    if (replyError || !replyMsg) {
      throw new Error("Unable to save companion reply.");
    }

    await supabase
      .from("companion_threads")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", threadId);

    return {
      threadId,
      userMessage: {
        id: userMsg.id,
        role: "user",
        content: userMsg.content,
        createdAt: userMsg.created_at,
        safetyFlag: userMsg.safety_flag,
      },
      assistantMessage: {
        id: replyMsg.id,
        role: "assistant",
        content: replyMsg.content,
        observationTag: replyMsg.observation_tag,
        createdAt: replyMsg.created_at,
        safetyFlag: replyMsg.safety_flag,
      },
      safetyTriggered: false,
      consentBlocked: false,
      contextCount: approvedMemoryCount + confirmedStatementCount,
    };
  });