// src/app/page.js

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isSettingsConfigured } from "@/lib/storage";

/* ─── Feature Cards Data ────────────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: KeyIcon,
    title: "Your Own API Key",
    desc: "Connect any OpenAI-compatible provider. Your key stays in your browser.",
    color: "purple",
  },
  {
    icon: ShieldIcon,
    title: "Private by Default",
    desc: "No accounts. No tracking. No data collection. Everything is local.",
    color: "blue",
  },
  {
    icon: BoltIcon,
    title: "Any Model, Any Provider",
    desc: "OpenAI, Groq, DeepSeek, Ollama, OpenRouter — if it has an API, it works.",
    color: "green",
  },
  {
    icon: CodeIcon,
    title: "Streaming Responses",
    desc: "Real-time token streaming for a fast, ChatGPT-like experience.",
    color: "orange",
  },
];

/* ─── Provider Logos (text-based) ───────────────────────────────────────────── */
const PROVIDERS = [
  "OpenAI",
  "Groq",
  "DeepSeek",
  "OpenRouter",
  "Together AI",
  "Ollama",
  "Mistral",
  "Any API",
];

/* ─── Home Page ─────────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [configured, setConfigured] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* Check if settings are already saved */
  useEffect(() => {
    setConfigured(isSettingsConfigured());
    setMounted(true);
  }, []);

  /* Avoid hydration mismatch with browser-only localStorage state */
  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* ══════════════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════════════ */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-20 pb-24 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-3xl" />
        </div>

        {/* Badge */}
        <div className="relative z-10 fade-in-up">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-purple-900/30 border border-purple-800/50 text-purple-300 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            Bring Your Own API
          </span>
        </div>

        {/* Headline */}
        <h1
          className="relative z-10 text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 fade-in-up"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="text-[#f5f5f5]">Universal</span>{" "}
          <span className="gradient-text">AI Chat</span>
        </h1>

        {/* Subheadline */}
        <p
          className="relative z-10 text-lg sm:text-xl text-[#a0a0a0] max-w-2xl mx-auto mb-10 leading-relaxed fade-in-up"
          style={{ animationDelay: "0.15s" }}
        >
          One interface for every AI model. Connect your own API key and chat
          with any OpenAI-compatible provider — privately, instantly, for free.
        </p>

        {/* CTA Buttons */}
        <div
          className="relative z-10 flex flex-col sm:flex-row gap-4 justify-center fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          <Link
            href="/chat"
            className="gradient-btn px-8 py-4 rounded-xl text-white font-semibold text-base inline-flex items-center gap-2"
          >
            <ChatBubbleIcon size={18} />
            {configured ? "Continue Chatting" : "Start Chat"}
          </Link>

          {!configured && (
            <Link
              href="/settings"
              className="
                px-8 py-4 rounded-xl font-semibold text-base
                bg-[#1e1e1e] border border-[#2e2e2e]
                text-[#a0a0a0] hover:text-[#f5f5f5]
                hover:border-[#444] transition-all
                inline-flex items-center gap-2
              "
            >
              <GearSmallIcon size={18} />
              Configure API
            </Link>
          )}
        </div>

        {/* Settings configured indicator */}
        {configured && (
          <div
            className="relative z-10 mt-5 fade-in-up"
            style={{ animationDelay: "0.25s" }}
          >
            <span className="inline-flex items-center gap-2 text-sm text-green-400">
              <CheckCircleIcon size={16} />
              API configured — ready to chat
            </span>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════
          PROVIDERS STRIP
      ══════════════════════════════════════════════════════ */}
      <section className="border-t border-[#2e2e2e] py-8 px-4">
        <p className="text-center text-xs text-[#666] uppercase tracking-widest mb-5 font-medium">
          Works with any OpenAI-compatible provider
        </p>
        <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
          {PROVIDERS.map((p) => (
            <span
              key={p}
              className="px-4 py-1.5 rounded-full text-xs font-medium bg-[#1a1a1a] border border-[#2e2e2e] text-[#a0a0a0]"
            >
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FEATURES GRID
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-[#f5f5f5] mb-3">
            Why Universal AI Chat?
          </h2>
          <p className="text-[#a0a0a0]">
            Everything you need, nothing you don't.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <div
              key={title}
              className="glass-card p-6 fade-in-up hover:border-[#444] transition-all"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${getIconBg(color)}`}
              >
                <Icon size={20} className={getIconColor(color)} />
              </div>
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-2">
                {title}
              </h3>
              <p className="text-sm text-[#666] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-20 border-t border-[#2e2e2e]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[#f5f5f5] mb-12">
            Get Started in 3 Steps
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Open Settings",
                desc: "Enter your API URL, key, and model name.",
              },
              {
                step: "2",
                title: "Save & Go",
                desc: "Your settings are saved locally in your browser.",
              },
              {
                step: "3",
                title: "Start Chatting",
                desc: "Chat with any AI model instantly.",
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full gradient-btn flex items-center justify-center text-white font-bold text-lg mb-4">
                  {step}
                </div>
                <h3 className="text-base font-semibold text-[#f5f5f5] mb-2">
                  {title}
                </h3>
                <p className="text-sm text-[#666]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          BOTTOM CTA
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-20 border-t border-[#2e2e2e]">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[#f5f5f5] mb-4">
            Ready to Chat?
          </h2>
          <p className="text-[#a0a0a0] mb-8">
            No signup. No subscription. Just paste your API key and go.
          </p>
          <Link
            href={configured ? "/chat" : "/settings"}
            className="gradient-btn inline-flex items-center gap-2 px-10 py-4 rounded-xl text-white font-semibold text-base"
          >
            {configured ? (
              <>
                <ChatBubbleIcon size={18} />
                Open Chat
              </>
            ) : (
              <>
                <GearSmallIcon size={18} />
                Set Up Now
              </>
            )}
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#2e2e2e] py-6 px-4 text-center">
        <p className="text-xs text-[#444]">
          Universal AI Chat — Bring your own API. Open source. Private by
          design.
        </p>
      </footer>
    </div>
  );
}

/* ─── Helper: Icon Background Colors ───────────────────────────────────────── */
function getIconBg(color) {
  const map = {
    purple: "bg-purple-900/30 border border-purple-800/50",
    blue: "bg-blue-900/30 border border-blue-800/50",
    green: "bg-green-900/30 border border-green-800/50",
    orange: "bg-orange-900/30 border border-orange-800/50",
  };
  return map[color] || map.purple;
}

function getIconColor(color) {
  const map = {
    purple: "text-purple-400",
    blue: "text-blue-400",
    green: "text-green-400",
    orange: "text-orange-400",
  };
  return map[color] || map.purple;
}

/* ═══════════════════════════════════════════════════════════════════════════════
   INLINE SVG ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function KeyIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  );
}

function ShieldIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function BoltIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function CodeIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function ChatBubbleIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function GearSmallIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function CheckCircleIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
