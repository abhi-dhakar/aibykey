// src/app/settings/page.js

import SettingsForm from "@/components/SettingsForm";
import SettingsHeader from "@/components/SettingsHeader";
import ProviderLinks from "@/components/ProviderLinks";

/* ─── Page Metadata ─────────────────────────────────────────────────────────── */
export const metadata = {
  title: "Settings — Universal AI Chat",
  description: "Configure your AI provider, API key, and model",
};

/* ─── Settings Page ─────────────────────────────────────────────────────────── */
export default function SettingsPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-4">
        {/* Header */}
        <SettingsHeader />

        {/* Info strip at top */}
        <div
          className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs pb-6 border-b"
          style={{
            color: "var(--text-muted)",
            borderColor: "var(--border-color)",
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldIcon size={12} style={{ color: "#22c55e" }} />
            Stored locally
          </span>
          <span style={{ color: "var(--text-faded)" }}>·</span>
          <span className="inline-flex items-center gap-1.5">
            <PlugIcon size={12} style={{ color: "var(--accent-light)" }} />
            OpenAI-compatible
          </span>
          <span style={{ color: "var(--text-faded)" }}>·</span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircleIcon
              size={12}
              style={{ color: "var(--accent-light)" }}
            />
            Auto-saves
          </span>
        </div>

        {/* Main Settings Card — full width */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--border-color)",
          }}
        >
          <div className="p-6 sm:p-10">
            <SettingsForm />
          </div>
        </div>

        {/* Provider Docs */}
        <ProviderLinks />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function ShieldIcon({ size = 20, style = {} }) {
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
      style={style}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function PlugIcon({ size = 20, style = {} }) {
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
      style={style}
    >
      <path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-6 6 6 6 0 0 1-6-6z" />
      <path d="M12 18v4" />
    </svg>
  );
}

function CheckCircleIcon({ size = 20, style = {} }) {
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
      style={style}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
