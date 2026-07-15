"use client";

import { useEffect, useRef, useState } from "react";
import { FAQS } from "@/lib/faqs";

type Msg = { id: number; role: "orbi" | "user"; text: string };

/* Knowledge base is the shared FAQ content (lib/faqs.ts) — Orbi matches
   visitor input against each entry's keywords, no backend needed. */
const KB = FAQS.map((f) => ({ keys: f.keys, answer: f.a }));

const GREETING = "Got a roof question? Ask me — or tap a topic below.";
const FALLBACK =
  "I can help with pricing, timelines, insurance claims, warranties, and licensing. Try one of the topics below, or call us for anything else.";

const QUICK = FAQS.map((f) => ({ label: f.label, q: f.q }));

function answerFor(text: string): string {
  const t = text.toLowerCase();
  for (const item of KB) {
    if (item.keys.some((k) => t.includes(k))) return item.answer;
  }
  return FALLBACK;
}

export function Orbi() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  // Greet on first open.
  useEffect(() => {
    if (open && messages.length === 0) {
      idRef.current += 1;
      setMessages([{ id: idRef.current, role: "orbi", text: GREETING }]);
    }
  }, [open, messages.length]);

  // Keep the latest message / typing indicator in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  function send(raw: string) {
    const q = raw.trim();
    if (!q || thinking) return;
    idRef.current += 1;
    const userMsg: Msg = { id: idRef.current, role: "user", text: q };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);
    const reply = answerFor(q);
    // Brief, human-feeling delay before the response lands.
    window.setTimeout(() => {
      idRef.current += 1;
      setMessages((m) => [...m, { id: idRef.current, role: "orbi", text: reply }]);
      setThinking(false);
    }, 600 + Math.min(700, reply.length * 4));
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[min(70vh,520px)] w-[min(92vw,360px)] animate-fade-up flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
          {/* Header */}
          <div className="flex items-center gap-3 bg-brand-900 px-4 py-3 text-white">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-accent-500">
              <ChatGlyph className="h-5 w-5" />
              {thinking && (
                <span className="absolute -inset-1 rounded-full border-2 border-accent-400/70 animate-ping" />
              )}
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Orbi</p>
              <p className="text-[11px] text-white/60">
                {thinking ? "Thinking…" : "Usually replies instantly"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Orbi"
              className="ml-auto rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <CloseGlyph className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-canvas px-4 py-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-md bg-accent-500 text-white"
                      : "rounded-bl-md bg-muted text-ink"
                  }`}
                >
                  {m.text}
                </p>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                  <span className="h-2 w-2 rounded-full bg-accent-500 animate-orbi-dot" />
                  <span className="h-2 w-2 rounded-full bg-accent-500 animate-orbi-dot [animation-delay:160ms]" />
                  <span className="h-2 w-2 rounded-full bg-accent-500 animate-orbi-dot [animation-delay:320ms]" />
                </div>
              </div>
            )}
          </div>

          {/* Quick replies */}
          <div className="flex flex-wrap gap-2 border-t border-line bg-surface px-4 py-3">
            {QUICK.map((q) => (
              <button
                key={q.label}
                type="button"
                disabled={thinking}
                onClick={() => send(q.q)}
                className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-accent-400 hover:text-accent-600 disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-surface px-3 py-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your roof…"
              aria-label="Message Orbi"
              className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-accent-400"
            />
            <button
              type="submit"
              disabled={thinking || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-white transition hover:bg-accent-600 disabled:opacity-40"
            >
              <SendGlyph className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Orbi assistant" : "Open Orbi assistant"}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-accent-500 text-white shadow-glow transition hover:scale-105 hover:bg-accent-600"
      >
        {open ? <CloseGlyph className="h-6 w-6" /> : <ChatGlyph className="h-6 w-6" />}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-accent-400 ring-2 ring-white" />
          </span>
        )}
      </button>
    </div>
  );
}

/* ── Glyphs ─────────────────────────────────────────────────────── */
function ChatGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 9 9 0 0 1-4-1L3 20l1-4.5a8.38 8.38 0 0 1-1-4A8.5 8.5 0 0 1 11.5 3 8.5 8.5 0 0 1 21 11.5z" />
      <circle cx="8.5" cy="11.5" r="0.6" fill="currentColor" />
      <circle cx="12" cy="11.5" r="0.6" fill="currentColor" />
      <circle cx="15.5" cy="11.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function CloseGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function SendGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}
