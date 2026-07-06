// src/app/settings/page.js

import SettingsForm from '@/components/SettingsForm'
import SettingsHeader from '@/components/SettingsHeader'
import ProviderLinks from '@/components/ProviderLinks'

/* ─── Page Metadata ─────────────────────────────────────────────────────────── */
export const metadata = {
  title: 'Settings — Universal AI Chat',
  description: 'Configure your AI provider, API key, and model',
}

/* ─── Settings Page ─────────────────────────────────────────────────────────── */
export default function SettingsPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>

      <div className="max-w-2xl mx-auto px-6 py-12 sm:py-20">

        {/* Header with breadcrumb and live status */}
        <SettingsHeader />

        {/* Main Settings Card */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="p-6 sm:p-8">
            <SettingsForm />
          </div>
        </div>

        {/* Info Notes */}
        <div className="mt-8 space-y-4">

          {/* Privacy */}
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: '#22c55e',
              }}
            >
              <ShieldIcon size={14} />
            </div>
            <div className="pt-0.5">
              <p className="text-sm font-medium mb-0.5" style={{ color: 'var(--text-primary)' }}>
                Everything is stored{' '}
                <span
                  className="font-serif italic font-normal"
                  style={{ color: 'var(--accent-light)' }}
                >
                  locally
                </span>
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Your API key never leaves your browser. We never see or store any of it.
              </p>
            </div>
          </div>

          {/* Compatibility */}
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--accent-light)',
              }}
            >
              <PlugIcon size={14} />
            </div>
            <div className="pt-0.5">
              <p className="text-sm font-medium mb-0.5" style={{ color: 'var(--text-primary)' }}>
                Works with{' '}
                <span
                  className="font-serif italic font-normal"
                  style={{ color: 'var(--accent-light)' }}
                >
                  any
                </span>{' '}
                OpenAI-compatible API
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                OpenAI, Groq, DeepSeek, OpenRouter, Ollama, Together AI, and more.
              </p>
            </div>
          </div>
        </div>

        {/* Provider Docs (client component) */}
        <ProviderLinks />

        {/* Footer note */}
        <p
          className="mt-10 text-center text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          Settings save automatically
        </p>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function ShieldIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

function PlugIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-6 6 6 6 0 0 1-6-6z" />
      <path d="M12 18v4" />
    </svg>
  )
}