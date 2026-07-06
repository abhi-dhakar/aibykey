// src/app/settings/page.js

import SettingsForm from "@/components/SettingsForm";

/* ─── Page Metadata ─────────────────────────────────────────────────────────── */
export const metadata = {
  title: "Settings — Universal AI Chat",
  description: "Configure your AI provider, API key, and model",
};

/* ─── Settings Page ─────────────────────────────────────────────────────────── */
export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* ── Page Header ── */}
        <div className="mb-10 fade-in-up">
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl gradient-btn flex items-center justify-center mb-5 pulse-glow">
            <GearIcon size={26} />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-[#f5f5f5] mb-2">Settings</h1>
          <p className="text-[#a0a0a0] text-base leading-relaxed">
            Connect your own AI provider. Your credentials are stored locally in
            your browser and never sent to our servers.
          </p>
        </div>

        {/* ── Settings Card ── */}
        <div
          className="glass-card p-8 fade-in-up"
          style={{ animationDelay: "0.1s" }}
        >
          <SettingsForm />
        </div>

        {/* ── Info Cards ── */}
        <div
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          {/* Privacy Card */}
          <div className="glass-card p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-900/30 border border-green-800/50 flex items-center justify-center flex-shrink-0">
                <LockIcon size={15} className="text-green-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#f5f5f5] mb-1">
                  Private & Secure
                </h3>
                <p className="text-xs text-[#666] leading-relaxed">
                  Your API key is stored only in your browser's localStorage. We
                  never see or store it.
                </p>
              </div>
            </div>
          </div>

          {/* Compatible Card */}
          <div className="glass-card p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-900/30 border border-purple-800/50 flex items-center justify-center flex-shrink-0">
                <PlugIcon size={15} className="text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#f5f5f5] mb-1">
                  Any OpenAI-Compatible API
                </h3>
                <p className="text-xs text-[#666] leading-relaxed">
                  Works with OpenAI, Groq, OpenRouter, DeepSeek, Ollama,
                  Together AI, and more.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Inline Icons ──────────────────────────────────────────────────────────── */
function GearIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function LockIcon({ size = 20, className = "" }) {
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
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function PlugIcon({ size = 20, className = "" }) {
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
      <path d="M18 6L6 18" />
      <path d="M7 17l-4 4" />
      <path d="M17 7l4-4" />
      <path d="M7 7l5 5" />
      <path d="M12 7V3" />
      <path d="M17 12h4" />
    </svg>
  );
}
