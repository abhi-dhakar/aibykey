// src/app/page.js

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { isSettingsConfigured } from '@/lib/storage'

/* ─── Home Page ───────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [configured, setConfigured] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setConfigured(isSettingsConfigured())
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>

      {/* ═══════════════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative px-6 pt-24 pb-32 sm:pt-32 sm:pb-40">

        <div className="max-w-3xl mx-auto text-center">

          {/* Small badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-8 fade-in-up"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e' }} />
            Bring your own API — 100% private
          </div>

          {/* Big headline with serif accent */}
          <h1
            className="display-text text-5xl sm:text-6xl md:text-7xl font-semibold mb-6 leading-[1.05] fade-in-up"
            style={{
              color: 'var(--text-primary)',
              animationDelay: '0.05s',
            }}
          >
            Chat with{' '}
            <span
              className="font-serif italic font-normal"
              style={{ color: 'var(--accent-light)' }}
            >
              any
            </span>{' '}
            AI model,
            <br />
            in{' '}
            <span
              className="font-serif italic font-normal"
              style={{ color: 'var(--accent-light)' }}
            >
              one
            </span>{' '}
            beautiful place.
          </h1>

          {/* Subtitle */}
          <p
            className="text-lg sm:text-xl leading-relaxed mb-10 max-w-xl mx-auto fade-in-up"
            style={{
              color: 'var(--text-secondary)',
              animationDelay: '0.1s',
            }}
          >
            A clean, private chat interface for OpenAI, Groq, DeepSeek,
            Claude, and any OpenAI-compatible provider.
          </p>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 fade-in-up"
            style={{ animationDelay: '0.15s' }}
          >
            <Link
              href="/chat"
              className="w-full sm:w-auto px-6 py-3 rounded-lg text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-all"
              style={{
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              {configured ? 'Continue chatting' : 'Start chatting'}
              <ArrowRightIcon size={14} />
            </Link>

            <Link
              href="/settings"
              className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium text-sm inline-flex items-center justify-center gap-2 border transition-colors"
              style={{
                background: 'transparent',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              View settings
            </Link>
          </div>

          {/* Keyboard hint */}
          <p
            className="mt-8 text-xs fade-in-up"
            style={{ color: 'var(--text-muted)', animationDelay: '0.2s' }}
          >
            Free forever · No signup required · Open source
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          PROVIDER STRIP
      ═══════════════════════════════════════════════════════════ */}
      <section
        className="border-y py-8"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="max-w-4xl mx-auto px-6">
          <p
            className="text-center text-xs font-medium mb-6"
            style={{ color: 'var(--text-muted)' }}
          >
            Compatible with
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-3">
            {PROVIDERS.map((name) => (
              <span
                key={name}
                className="text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FEATURES
      ═══════════════════════════════════════════════════════════ */}
      <section className="px-6 py-24 sm:py-32">
        <div className="max-w-5xl mx-auto">

          {/* Section header */}
          <div className="max-w-2xl mb-16">
            <h2
              className="display-text text-3xl sm:text-4xl font-semibold mb-4 leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Everything you need.{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--text-muted)' }}
              >
                Nothing you don't.
              </span>
            </h2>
            <p
              className="text-base leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Focused on what matters: fast responses, clean design,
              and complete control over your data.
            </p>
          </div>

          {/* Feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-12">
            {FEATURES.map((feature) => (
              <div key={feature.title}>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--accent-light)',
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          PRIVACY QUOTE SECTION
      ═══════════════════════════════════════════════════════════ */}
      <section
        className="px-6 py-24 border-y"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <p
            className="font-serif text-2xl sm:text-3xl md:text-4xl leading-relaxed mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            "Your keys, your data, your rules.{' '}
            <em style={{ color: 'var(--accent-light)' }}>
              We never see any of it.
            </em>
            "
          </p>
          <div
            className="inline-flex items-center gap-2 text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <ShieldIcon size={12} />
            <span>Everything runs in your browser</span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════════════════ */}
      <section className="px-6 py-24 sm:py-32">
        <div className="max-w-4xl mx-auto">

          <div className="mb-16 text-center">
            <h2
              className="display-text text-3xl sm:text-4xl font-semibold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Get started in{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--accent-light)' }}
              >
                seconds
              </span>
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              No signup. No credit card. Just three simple steps.
            </p>
          </div>

          <div className="space-y-1">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="flex items-start gap-6 py-6 border-b last:border-0"
                style={{ borderColor: 'var(--border-color)' }}
              >
                {/* Number */}
                <div
                  className="font-serif text-4xl font-normal leading-none flex-shrink-0 w-12"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </div>

                {/* Content */}
                <div className="flex-1 pt-1">
                  <h3
                    className="text-lg font-semibold mb-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════════ */}
      <section
        className="px-6 py-24 sm:py-32 border-t"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <h2
            className="display-text text-3xl sm:text-5xl font-semibold mb-6 leading-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Ready to{' '}
            <span
              className="font-serif italic font-normal"
              style={{ color: 'var(--accent-light)' }}
            >
              begin?
            </span>
          </h2>
          <p
            className="text-base sm:text-lg mb-10"
            style={{ color: 'var(--text-secondary)' }}
          >
            Set up takes less than a minute.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={configured ? '/chat' : '/settings'}
              className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium text-sm inline-flex items-center justify-center gap-2 transition-opacity"
              style={{
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              {configured ? 'Open chat' : 'Get started'}
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════ */}
      <footer
        className="border-t px-6 py-10"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: 'var(--accent-primary)' }}
            >
              <span className="text-white font-bold text-[10px]">AI</span>
            </div>
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Universal AI
            </span>
          </div>

          {/* Copyright */}
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © 2025 Universal AI Chat · Open source
          </p>

          {/* Links */}
          <div className="flex items-center gap-5">
            <Link
              href="/chat"
              className="text-xs transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              Chat
            </Link>
            <Link
              href="/settings"
              className="text-xs transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════════════════════ */

const PROVIDERS = [
  'OpenAI', 'Groq', 'DeepSeek', 'OpenRouter',
  'Together AI', 'Ollama', 'Mistral', 'Anthropic',
]

const FEATURES = [
  {
    icon: <KeyIcon size={16} />,
    title: 'Bring your own API',
    desc: 'Use your own keys from any OpenAI-compatible provider. No middleman.',
  },
  {
    icon: <BoltIcon size={16} />,
    title: 'Streaming responses',
    desc: 'Real-time token streaming for a fast, ChatGPT-like experience.',
  },
  {
    icon: <CodeIcon size={16} />,
    title: 'Markdown & code',
    desc: 'Full syntax highlighting, tables, and one-click code copying.',
  },
  {
    icon: <ImageIcon size={16} />,
    title: 'File attachments',
    desc: 'Upload images, PDFs, and text files. Drag, drop, or paste in.',
  },
  {
    icon: <ShieldIcon size={16} />,
    title: 'Local & private',
    desc: 'Everything stays in your browser. No accounts, no tracking.',
  },
  {
    icon: <SlidersIcon size={16} />,
    title: 'Advanced controls',
    desc: 'Temperature, system prompts, model switching, and more.',
  },
]

const STEPS = [
  {
    title: 'Add your API key',
    desc: 'Head to Settings and paste your API URL, key, and preferred model.',
  },
  {
    title: 'Start a conversation',
    desc: 'Open the chat and send your first message. Responses stream in real-time.',
  },
  {
    title: 'Customize as you go',
    desc: 'Switch models, adjust temperature, or set a custom system prompt.',
  },
]

/* ═══════════════════════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function ArrowRightIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

function KeyIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  )
}

function BoltIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

function CodeIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  )
}

function ImageIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}

function ShieldIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

function SlidersIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  )
}