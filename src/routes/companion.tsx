import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookmarkCheck,
  BookmarkPlus,
  HeartHandshake,
  Mic,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import companionHorizon from "@/assets/companion-horizon.png";
import { REFLECTION_PROMPT_CHIPS } from "@/data/demo-data";
import { useWellbeing } from "@/state/wellbeing-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

function CompanionPage() {
  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    sendCompanionMessage,
    createCompanionThread,
    saveMessageToWellbeing,
    preferences,
    statements,
    setSafetyOpen,
  } = useWellbeing();

  const [input, setInput] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const confirmedContext = statements.filter((s) => s.source === "confirmed").slice(0, 3);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [activeThread?.messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeThread) return;
    sendCompanionMessage(input, activeThread.id);
    setInput("");
  };

  return (
    <div className="space-y-6">
      {/* Serene Atmospheric Header */}
      <header className="relative overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-(--shadow-card)">
        <img
          src={companionHorizon}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-editorial text-2xl font-medium text-foreground sm:text-3xl">
                AI Companion
              </h1>
              <Badge variant="demo">Local prototype · No live AI API</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Style: <span className="font-medium text-foreground">{preferences.companionStyle}</span>{" "}
              · Grounded reflection without blind agreement or diagnosis
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => createCompanionThread()}>
              <Plus className="h-3.5 w-3.5" />
              New reflection
            </Button>
            <Button variant="lavender" size="sm" onClick={() => setVoiceOpen(true)}>
              <Mic className="h-3.5 w-3.5" />
              Voice preview
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Reflective Conversation Canvas */}
        <section className="surface-card flex h-[640px] flex-col overflow-hidden lg:col-span-8">
          {/* Thread header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-6 py-4">
            <div>
              <h2 className="font-editorial text-lg font-medium text-foreground">
                {activeThread?.title ?? "Quiet reflection"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {activeThread?.dateLabel} · {activeThread?.topicTag}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSafetyOpen(true)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <HeartHandshake className="h-3.5 w-3.5 text-primary" />
              Need human support?
            </Button>
          </div>

          {/* Spacious editorial messages */}
          <div ref={scrollContainerRef} className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {activeThread?.messages.map((msg) => {
              const isCompanion = msg.role === "companion";
              return (
                <article
                  key={msg.id}
                  className={`flex flex-col ${isCompanion ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-5 py-4 sm:max-w-[84%] ${
                      isCompanion
                        ? "border border-border/80 bg-surface-tinted/80 text-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px]">
                      <span
                        className={
                          isCompanion
                            ? "font-medium tracking-wide text-primary uppercase"
                            : "font-medium text-primary-foreground/80"
                        }
                      >
                        {isCompanion ? "N3:5 Companion" : preferences.displayName}
                      </span>
                      <span
                        className={
                          isCompanion ? "text-muted-foreground" : "text-primary-foreground/75"
                        }
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                    <p
                      className={`text-sm leading-[1.68] ${
                        isCompanion ? "text-foreground/95" : "text-primary-foreground"
                      }`}
                    >
                      {msg.content}
                    </p>

                    {isCompanion && (msg.observationTag || !msg.savedToWellbeing) && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                        {msg.observationTag ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-lavender-foreground">
                            <Sparkles className="h-3 w-3 text-lavender" />
                            {msg.observationTag}
                          </span>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          disabled={Boolean(msg.savedToWellbeing)}
                          onClick={() => {
                            if (!activeThread) return;
                            saveMessageToWellbeing(activeThread.id, msg.id, "experiences");
                            toast.success("Saved to My Wellbeing · Experiences");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary-soft/60 disabled:cursor-default disabled:opacity-65"
                        >
                          {msg.savedToWellbeing ? (
                            <>
                              <BookmarkCheck className="h-3.5 w-3.5" />
                              Saved to profile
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
                </article>
              );
            })}
          </div>

          {/* Prompt suggestions + Composer */}
          <div className="border-t border-border/70 bg-background/60 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {REFLECTION_PROMPT_CHIPS.slice(0, 3).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    if (!activeThread) return;
                    sendCompanionMessage(chip, activeThread.id);
                  }}
                  className="cursor-pointer rounded-full border border-border bg-card px-3 py-1 text-[11px] text-foreground/80 transition-colors hover:border-primary/30 hover:bg-primary-soft/50"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Write at your own pace… (Enter to send, Shift+Enter for new line)"
                className="flex-1 resize-none rounded-2xl border border-input bg-card px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open voice preview"
                onClick={() => setVoiceOpen(true)}
                className="h-11 w-11 shrink-0 rounded-2xl"
              >
                <Mic className="h-4 w-4 text-lavender" />
              </Button>
              <Button type="submit" size="lg" className="h-11 shrink-0 rounded-2xl px-5">
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
          </div>
        </section>

        {/* Quiet Right Context Rail */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Conversation History */}
          <section className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-lg font-medium text-foreground">
                Recent reflections
              </h2>
              <span className="text-xs text-muted-foreground">{threads.length} threads</span>
            </div>
            <ul className="mt-3.5 space-y-2">
              {threads.map((thread) => {
                const selected = thread.id === activeThread?.id;
                return (
                  <li key={thread.id}>
                    <button
                      type="button"
                      onClick={() => setActiveThreadId(thread.id)}
                      className={`w-full cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-primary/30 bg-primary-soft/60 text-foreground"
                          : "border-border/80 bg-background/50 text-foreground/85 hover:bg-surface-tinted"
                      }`}
                    >
                      <p className="truncate text-sm font-medium">{thread.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {thread.dateLabel} · {thread.messages.length} entries
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Active Context Held */}
          <section className="surface-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-lg font-medium text-foreground">
                Context N3:5 holds
              </h2>
              <Badge variant="confirmed">Confirmed</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Only facts you've confirmed guide tone and questions.
            </p>
            <ul className="mt-3.5 space-y-2.5">
              {confirmedContext.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-border/70 bg-surface-tinted/70 p-3 text-xs leading-relaxed text-foreground/85"
                >
                  {item.text}
                </li>
              ))}
            </ul>
          </section>

          {/* Visible Safety & Support Card */}
          <section className="rounded-2xl border border-primary/20 bg-primary-soft/45 p-5">
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="space-y-1.5">
                <h3 className="font-editorial text-base font-medium text-foreground">
                  Safety & real-world care
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  N3:5 supports self-reflection and daily habits, not therapy or emergency care. If
                  today feels acutely unsafe, human help is always available.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSafetyOpen(true)}
                  className="mt-2"
                >
                  View crisis & support options
                </Button>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <VoicePreviewDialog open={voiceOpen} onOpenChange={setVoiceOpen} />
    </div>
  );
}