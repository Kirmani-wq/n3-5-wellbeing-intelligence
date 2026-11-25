import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BookmarkCheck,
  BookmarkPlus,
  HeartHandshake,
  MessageSquare,
  Mic,
  Plus,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { getProfileInitial } from "@/lib/greeting";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/layout/PageBanner";
import { LotusOrb } from "@/components/layout/N35Mark";
import { VoicePreviewDialog } from "@/components/companion/VoicePreviewDialog";

export const Route = createFileRoute("/companion")({
  head: () => ({
    meta: [
      { title: "AI Companion · N3:5" },
      {
        name: "description",
        content:
          "A thoughtful, emotionally intelligent reflection space with clear boundaries and local prototype conversation controls.",
      },
      { property: "og:title", content: "AI Companion · N3:5" },
      {
        property: "og:description",
        content:
          "A thoughtful, emotionally intelligent reflection space with clear boundaries and local prototype conversation controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CompanionPage,
});

const COMPANION_QUICK_CHIPS = [
  "Explore patterns",
  "Try a breathing exercise",
  "Talk about this more",
];

function CompanionPage() {
  const navigate = useNavigate();
  const {
    mode,
    threads,
    activeThreadId,
    setActiveThreadId,
    sendCompanionMessage,
    createCompanionThread,
    clearCompanionHistory,
    saveMessageToWellbeing,
    preferences,
    setSafetyOpen,
  } = useWellbeing();

  const [input, setInput] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const userInitial = getProfileInitial(preferences.displayName);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [activeThread?.messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendCompanionMessage(input, activeThread?.id);
    setInput("");
  };

  const handleChip = (chip: string) => {
    if (chip === "Explore patterns") {
      navigate({ to: "/insights" });
      return;
    }
    if (chip === "Try a breathing exercise") {
      navigate({ to: "/habits" });
      return;
    }
    sendCompanionMessage("I'd like to unpack what's behind this hesitation.", activeThread?.id);
  };

  return (
    <div>
      <PageBanner
        title="AI Companion"
        subtitle="I'm here for you — always."
        rightAction={
          <Button
            variant="outline"
            size="sm"
            className="rounded-full bg-card/90"
            onClick={() => createCompanionThread()}
          >
            <Plus className="h-3.5 w-3.5" />
            New chat
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Conversation History Rail (matches 06_ai_companion_reference.png) */}
        <aside className="space-y-5 lg:col-span-4">
          <section className="surface-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-base font-semibold text-foreground">
                  Conversation History
                </h2>
                <Badge variant={mode === "cloud" ? "confirmed" : "demo"}>
                  {mode === "cloud" ? "Private" : "Local"}
                </Badge>
              </div>

              <ul className="mt-4 space-y-2">
                {threads.map((thread) => {
                  const selected = thread.id === activeThread?.id;
                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => setActiveThreadId(thread.id)}
                        className={`flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                          selected
                            ? "border-primary/25 bg-primary-soft/65 text-foreground"
                            : "border-transparent bg-transparent text-foreground/85 hover:bg-surface-tinted"
                        }`}
                      >
                        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] text-muted-foreground">
                            {thread.dateLabel}
                          </span>
                          <span className="mt-0.5 block truncate text-sm font-medium">
                            {thread.title}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 border-t border-border/70 pt-3">
              <button
                type="button"
                onClick={() => {
                  clearCompanionHistory();
                  toast(
                    mode === "cloud"
                      ? "Conversation history deleted from your account"
                      : "Conversation history cleared locally",
                  );
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/8 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            </div>
          </section>

          {/* Visible Safety & Support Entry */}
          <section className="surface-sage-tint p-5">
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="space-y-1.5">
                <h3 className="font-editorial text-sm font-semibold text-foreground">
                  Boundaries &amp; human support
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {mode === "cloud"
                    ? "N3:5 offers reflective questions, not clinical diagnosis or emergency care. Server-side safety & stub active — no live AI model connected yet."
                    : "N3:5 offers reflective questions, not clinical diagnosis or emergency care. Local demo replies only — no AI API connected."}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSafetyOpen(true)}
                  className="mt-1.5 rounded-full bg-card"
                >
                  Crisis &amp; support options
                </Button>
              </div>
            </div>
          </section>
        </aside>

        {/* Main Reflective Conversation Canvas */}
        <section className="surface-card flex h-[620px] flex-col overflow-hidden lg:col-span-8">
          {/* Spacious editorial messages */}
          <div ref={scrollContainerRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
            {(!activeThread || activeThread.messages.length === 0) && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-editorial text-lg font-medium text-foreground">
                  A quiet place to think out loud
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
                  Share what is on your mind below. Your reflections stay strictly private, and
                  nothing enters your long-term memory unless you explicitly save or approve it.
                </p>
              </div>
            )}
            {activeThread?.messages.map((msg, idx) => {
              const isCompanion = msg.role === "companion";
              const isLast = idx === (activeThread.messages.length ?? 0) - 1;

              return (
                <div key={msg.id} className="space-y-3">
                  <article className={`flex items-start gap-3 ${isCompanion ? "justify-start" : "justify-end"}`}>
                    {isCompanion && <LotusOrb size="sm" className="mt-0.5" />}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3.5 sm:max-w-[78%] ${
                        isCompanion
                          ? "border border-lavender/15 bg-lavender-soft/60 text-foreground"
                          : "border border-primary/15 bg-primary-soft/75 text-foreground"
                      }`}
                    >
                      <p className="text-sm leading-[1.65] text-foreground">{msg.content}</p>

                      {isCompanion && (
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-lavender/15 pt-2 text-[11px]">
                          <span className="text-muted-foreground">
                            {msg.observationTag ?? `Tone: ${preferences.companionStyle}`}
                          </span>
                          <button
                            type="button"
                            disabled={Boolean(msg.savedToWellbeing)}
                            onClick={() => {
                              if (!activeThread) return;
                              saveMessageToWellbeing(activeThread.id, msg.id, "experiences");
                              toast.success("Saved to My Wellbeing · Experiences");
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 font-medium text-primary hover:underline disabled:cursor-default disabled:opacity-60"
                          >
                            {msg.savedToWellbeing ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                Saved
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                Save to My Wellbeing
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {!isCompanion && (
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-xs font-medium text-lavender-foreground">
                        {userInitial ?? <User className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    )}
                  </article>

                  {isCompanion && isLast && (
                    <div className="flex flex-wrap gap-2 pl-13">
                      {COMPANION_QUICK_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleChip(chip)}
                          className="cursor-pointer rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground/85 shadow-2xs transition-colors hover:border-primary/35 hover:bg-primary-soft/50"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pill Bottom Composer matching reference */}
          <div className="border-t border-border/70 bg-background/45 p-4 sm:px-6">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-1.5 pl-5 shadow-2xs"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your reflection…"
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
              />
              <button
                type="button"
                aria-label="Open voice preview"
                onClick={() => setVoiceOpen(true)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-lavender transition-colors hover:bg-lavender-soft"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      <VoicePreviewDialog open={voiceOpen} onOpenChange={setVoiceOpen} />
    </div>
  );
}