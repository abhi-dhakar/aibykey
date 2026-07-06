// src/components/ProviderLinks.js

'use client'

/* ─── Provider Documentation Links ─────────────────────────────────────────── */
const PROVIDER_LINKS = [
  { name: 'OpenAI', url: 'https://platform.openai.com/api-keys' },
  { name: 'Groq', url: 'https://console.groq.com/keys' },
  { name: 'OpenRouter', url: 'https://openrouter.ai/keys' },
  { name: 'DeepSeek', url: 'https://platform.deepseek.com/api_keys' },
  { name: 'Together AI', url: 'https://api.together.xyz/settings/api-keys' },
  { name: 'Anthropic', url: 'https://console.anthropic.com/settings/keys' },
]

export default function ProviderLinks() {
  return (
    <div className="mt-10 pt-8 border-t" style={{ borderColor: 'var(--border-color)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Get API keys
        </p>
        <p className="text-[10px]" style={{ color: 'var(--text-faded)' }}>
          Opens in new tab
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {PROVIDER_LINKS.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="provider-link group inline-flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all border"
          >
            <span className="font-medium">{link.name}</span>
            <ExternalLinkIcon
              size={12}
              className="opacity-30 group-hover:opacity-100 transition-opacity"
            />
          </a>
        ))}
      </div>
    </div>
  )
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */

function ExternalLinkIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}