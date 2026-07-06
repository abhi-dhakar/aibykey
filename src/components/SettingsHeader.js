// src/components/SettingsHeader.js

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { isSettingsConfigured, loadSettings } from '@/lib/storage'

/* ─── Settings Header with Live Status ────────────────────────────────────── */
export default function SettingsHeader() {
  const [mounted, setMounted] = useState(false)
  const [configured, setConfigured] = useState(false)
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    setConfigured(isSettingsConfigured())
    setSettings(loadSettings())
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="mb-10">

      {/* Breadcrumb */}
      <div
        className="flex items-center gap-1.5 text-xs mb-8"
        style={{ color: 'var(--text-muted)' }}
      >
        <Link
          href="/"
          className="transition-colors"
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          Home
        </Link>
        <ChevronRightIcon size={11} style={{ opacity: 0.5 }} />
        <span style={{ color: 'var(--text-secondary)' }}>Settings</span>
      </div>

      {/* Title with serif accent */}
      <div className="mb-4">
        <h1
          className="display-text text-4xl sm:text-5xl font-semibold leading-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Settings.{' '}
          <span
            className="font-serif italic font-normal"
            style={{ color: 'var(--text-muted)' }}
          >
            Simple.
          </span>
        </h1>
      </div>

      {/* Description */}
      <p
        className="text-base leading-relaxed max-w-lg"
        style={{ color: 'var(--text-secondary)' }}
      >
        Configure your AI provider and personalize how the assistant responds.
      </p>

      {/* Connection status */}
      <div
        className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs pb-6 border-b"
        style={{
          color: 'var(--text-muted)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full ${configured ? 'animate-pulse' : ''}`}
            style={{ background: configured ? '#22c55e' : 'var(--text-faded)' }}
          />
          <span
            className="font-medium"
            style={{ color: configured ? '#22c55e' : 'var(--text-muted)' }}
          >
            {configured ? 'Connected' : 'Not connected'}
          </span>
        </div>

        {/* Divider dot */}
        {configured && settings && (
          <>
            <span style={{ color: 'var(--text-faded)' }}>·</span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {settings.apiUrl?.replace(/^https?:\/\//, '').split('/')[0]}
            </span>

            <span style={{ color: 'var(--text-faded)' }}>·</span>
            <span
              className="font-mono"
              style={{ color: 'var(--text-secondary)' }}
            >
              {settings.model}
            </span>

            <span style={{ color: 'var(--text-faded)' }}>·</span>
            <Link
              href="/chat"
              className="inline-flex items-center gap-1 transition-opacity"
              style={{ color: 'var(--accent-light)' }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.7')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Open chat
              <ArrowRightIcon size={11} />
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */

function ChevronRightIcon({ size = 20, style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={style}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

function ArrowRightIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}