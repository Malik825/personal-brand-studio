import { useState, useRef, useEffect } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, RotateCcw, ArrowUpRight, Maximize2, Calendar } from "lucide-react";
import portraitMobile from "@/assets/profile-mobile.webp";
import { sendChatMessage } from "@/server/chat";
import { trackEvent } from "@/lib/analytics/posthog";
import { detectLeadIntent } from "@/lib/assistant-intent";
import { buildContactSearch, conversionCopy, directChannels } from "@/content/conversion";
import { AssistantMarkdown } from "./AssistantMarkdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "huggingface" | "groq" | "grok" | "openai" | "knowledge-base";
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "I'm Sule's portfolio assistant. Ask me about his projects, stack, or availability.",
    source: "knowledge-base",
  },
];

const SUGGESTED_PROMPTS = [
  "What is Sule's core tech stack?",
  "Tell me about Classic Ventures",
  "How does Life Compass handle data?",
  "Is Sule open to new roles?",
];

export function AssistantDrawer() {
  const router = useRouter();
  const isChat = useRouterState({ select: (s) => s.location.pathname.startsWith("/ask") });
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [handoffDismissed, setHandoffDismissed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    trackEvent("assistant_message_sent", {
      query_length: query.length,
      surface: "drawer",
    });

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendChatMessage({
        data: {
          message: query,
          history,
        },
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.reply,
        source: res.source,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "I apologize, but I encountered an error while retrieving that answer. You can always reach out directly to Sule at abdulmaliksuleman75@gmail.com.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages(INITIAL_MESSAGES);
    setHandoffDismissed(false);
  };

  const latestSource = messages[messages.length - 1]?.source;
  const userMessageTexts = messages.filter((m) => m.role === "user").map((m) => m.content);
  const leadIntent = detectLeadIntent(userMessageTexts);
  const showHandoff =
    !isLoading &&
    !handoffDismissed &&
    leadIntent.shouldShowHandoff &&
    messages[messages.length - 1]?.role === "assistant";

  if (isChat) return null;

  return (
    <>
      {/* Floating Trigger Button */}
      <div data-print-hide className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 print:hidden">
        <motion.button
          onClick={() =>
            setIsOpen((prev) => {
              const next = !prev;
              if (next) {
                trackEvent("assistant_drawer_opened");
              }
              return next;
            })
          }
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close portfolio assistant" : "Ask Sule's Assistant"}
          className="group relative flex size-12 sm:size-auto sm:h-10 items-center justify-center sm:justify-start gap-2.5 rounded-full border border-border/80 bg-card/95 p-0 sm:px-4 sm:py-2 text-xs font-medium text-foreground backdrop-blur-md transition-colors hover:border-foreground/30 hover:bg-card shadow-lg"
        >
          {isOpen ? (
            <X className="size-5 sm:size-4 text-foreground" />
          ) : (
            <div className="relative flex items-center justify-center shrink-0">
              <img
                src={portraitMobile}
                alt="Sule Malik"
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                className="size-8 sm:size-6 rounded-full object-cover object-top ring-1 ring-border/80 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500 ring-1 ring-card" />
              </span>
            </div>
          )}

          <span className="hidden sm:inline tracking-wide">
            {isOpen ? "Close Assistant" : "Ask Sule\u2019s Assistant"}
          </span>
          <span className="sr-only">
            {isOpen ? "Close portfolio assistant" : "Ask Sule's Assistant"}
          </span>
        </motion.button>
      </div>

      {/* Slide-out Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            data-print-hide
            className="fixed bottom-20 right-4 z-50 flex h-[580px] w-[calc(100vw-2rem)] max-w-[420px] flex-col rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-xl sm:right-6 print:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={portraitMobile}
                  alt="Sule Malik"
                  width={32}
                  height={32}
                  loading="lazy"
                  decoding="async"
                  className="size-8 rounded-full object-cover object-top ring-1 ring-border/80 shrink-0"
                />
                <div>
                  <h3 className="font-display text-sm font-semibold text-foreground">Sule&apos;s Assistant</h3>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    {latestSource === "huggingface"
                      ? "Hugging Face AI online"
                      : latestSource === "groq"
                      ? "Groq AI online"
                      : latestSource === "grok"
                      ? "Grok AI online"
                      : latestSource === "openai"
                      ? "GPT-4o online"
                      : "Knowledge base online"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  to="/ask"
                  onClick={() => setIsOpen(false)}
                  title="Open full page chat"
                  aria-label="Open full page chat"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <Maximize2 className="size-3.5" />
                </Link>
                <button
                  onClick={resetChat}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  title="Close assistant"
                  aria-label="Close assistant"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-xs leading-relaxed">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground font-medium rounded-br-sm"
                        : "bg-muted/60 text-foreground border border-border/50 rounded-bl-sm"
                    }`}
                  >
                    {m.role === "assistant" ? (
                      <AssistantMarkdown
                        content={m.content}
                        onInternalNavigate={(href) => {
                          setIsOpen(false);
                          void router.navigate({ href });
                        }}
                      />
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl bg-muted/60 px-3.5 py-2.5 border border-border/50">
                    <span className="size-1.5 animate-bounce rounded-full bg-foreground/40 [animation-delay:-0.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-foreground/40 [animation-delay:-0.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-foreground/40" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Docked lead-capture handoff right above input bar */}
            {showHandoff && (
              <div className="border-t border-primary/20 bg-primary/[0.06] px-3.5 py-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-foreground leading-snug">
                    {leadIntent.intentType === "hiring"
                      ? conversionCopy.assistantHandoff.hiringTitle
                      : conversionCopy.assistantHandoff.projectTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => setHandoffDismissed(true)}
                    aria-label="Dismiss suggestion"
                    className="rounded-md p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Link
                    to="/contact"
                    search={buildContactSearch({
                      service: leadIntent.suggestedService,
                      ref: "assistant",
                      brief: leadIntent.briefSeed,
                    })}
                    onClick={() => {
                      trackEvent("assistant_lead_handoff_clicked", {
                        surface: "drawer",
                        intent_type: leadIntent.intentType,
                        service_type: leadIntent.suggestedService,
                      });
                      setIsOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <span>{conversionCopy.assistantHandoff.primaryCta}</span>
                    <ArrowUpRight className="size-3" />
                  </Link>

                  {directChannels.bookingUrl ? (
                    <a
                      href={directChannels.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("booking_link_clicked", { surface: "assistant_drawer" })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background/80 px-3 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Calendar className="size-3" />
                      <span>{conversionCopy.assistantHandoff.bookingCta}</span>
                    </a>
                  ) : null}
                </div>
              </div>
            )}

            {/* Suggested Prompt Chips (only shown if few messages) */}
            {messages.length <= 2 && !isLoading && (
              <div className="border-t border-border/40 px-3 py-2 flex flex-wrap gap-1.5 bg-muted/20">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight className="size-2.5 opacity-60" />
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="border-t border-border/70 p-3 bg-card"
            >
              <div className="relative flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about stack, projects, or roles..."
                  disabled={isLoading}
                  className="w-full rounded-xl border border-input bg-background/70 px-3.5 py-2 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="absolute right-1.5 rounded-lg bg-primary p-1.5 text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-30"
                >
                  <Send className="size-3" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
