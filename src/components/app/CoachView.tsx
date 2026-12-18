"use client";

import React, { useState } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";

const SAMPLE_PROMPTS = [
  "What should I train today?",
  "How can I reach my protein target?",
  "Show my strength progress.",
  "Suggest a beginner full-body workout.",
  "Help me plan tomorrow's routine.",
];

export function CoachView({ isDemo = false }: { isDemo?: boolean }) {
  const [messages, setMessages] = useState<{ role: "user" | "coach"; text: string }[]>([
    {
      role: "coach",
      text: "Hi! I'm FitQuest Coach. I use only your authorized FitQuest data to help with workouts, macro targets, substitutions, and routines. Ask me anything!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (prompt: string) => {
    const q = prompt.trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, isDemo }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "coach", text: data.reply || "I couldn't process that right now." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "coach", text: "Connection error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Bot className="h-5 w-5 text-[#A779FF]" /> FitQuest AI Coach
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Provides general fitness &amp; nutrition guidance using your authorized data. Never makes medical diagnoses or edits saved records without confirmation.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => ask(p)}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs hover:border-[#A779FF]"
          >
            <Sparkles className="h-3 w-3 text-[#A779FF]" /> {p}
          </button>
        ))}
      </div>

      <div className="fq-card flex h-[460px] flex-col p-4">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#B6F536] text-[#0B0F14] font-medium"
                    : "border border-[var(--border)] bg-[var(--bg)]/80"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
              <Loader2 className="h-4 w-4 animate-spin text-[#A779FF]" /> FitQuest Coach is thinking...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="mt-3 flex gap-2 border-t border-[var(--border)] pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask FitQuest Coach..."
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs outline-none focus:border-[#A779FF]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A779FF] px-4 py-2.5 text-xs font-bold text-[#0B0F14]"
          >
            <Send className="h-3.5 w-3.5" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
