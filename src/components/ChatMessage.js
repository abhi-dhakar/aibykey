// src/components/ChatMessage.js

'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import CodeBlock from './CodeBlock'
import { MessageAttachment } from './FilePreview'

export default function ChatMessage({
  role,
  content,
  attachments = [],
  model,
  isLoading = false,
  isStreaming = false,
}) {
  const isUser = role === 'user'
  const [copiedMessage, setCopiedMessage] = useState(false)

  async function handleCopyMessage() {
    try {
      let text = content
      if (attachments.length > 0) {
        text +=
          '\n\n[Attached files: ' +
          attachments.map((a) => a.name).join(', ') +
          ']'
      }
      await navigator.clipboard.writeText(text)
      setCopiedMessage(true)
      setTimeout(() => setCopiedMessage(false), 2000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  const showCopyButton = !isLoading && !isStreaming && content

  /* ═══════════════════════════════════════════════════════════
     USER MESSAGE — Aligned RIGHT with avatar beside
  ═══════════════════════════════════════════════════════════ */
  if (isUser) {
    return (
      <div
        className="flex gap-3 w-full justify-end group"
        style={{ minWidth: 0 }}
      >
        <div
          className="flex flex-col items-end"
          style={{ minWidth: 0, maxWidth: '85%' }}
        >
          {/* Bubble */}
          <div
            className="px-4 py-3 rounded-2xl rounded-tr-sm text-white text-sm leading-relaxed"
            style={{
              minWidth: 0,
              maxWidth: '100%',
              overflow: 'hidden',
              background: 'var(--user-bubble-bg)',
              color: 'var(--user-bubble-text)',
            }}
          >
            {/* Attachments */}
            {attachments && attachments.length > 0 && (
              <div className="mb-2 space-y-2">
                {attachments.map((att, idx) => (
                  <MessageAttachment key={idx} attachment={att} />
                ))}
              </div>
            )}

            <p className="whitespace-pre-wrap break-words">{content}</p>
          </div>

          {/* Copy Button */}
          {showCopyButton && (
            <button
              onClick={handleCopyMessage}
              className="mt-1.5 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors"
              style={{
                color: copiedMessage ? '#22c55e' : 'var(--text-muted)',
                opacity: copiedMessage ? 1 : 0.7,
              }}
              onMouseEnter={(e) => {
                if (!copiedMessage) {
                  e.currentTarget.style.color = 'var(--text-primary)'
                  e.currentTarget.style.opacity = '1'
                }
              }}
              onMouseLeave={(e) => {
                if (!copiedMessage) {
                  e.currentTarget.style.color = 'var(--text-muted)'
                  e.currentTarget.style.opacity = '0.7'
                }
              }}
              aria-label="Copy message"
            >
              {copiedMessage ? (
                <>
                  <CheckSmallIcon size={12} />
                  Copied!
                </>
              ) : (
                <>
                  <CopySmallIcon size={12} />
                  Copy
                </>
              )}
            </button>
          )}
        </div>

        {/* User Avatar */}
        <div
          className="flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center mt-1"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <UserIcon size={16} />
        </div>
      </div>
    )
  }

  /* ═══════════════════════════════════════════════════════════
     ASSISTANT MESSAGE — Avatar + model ABOVE, bubble FULL WIDTH below
  ═══════════════════════════════════════════════════════════ */
  return (
    <div
      className={`flex flex-col w-full group ${
        isStreaming ? 'streaming-message-enter' : ''
      }`}
      style={{ minWidth: 0 }}
    >
      {/* ─── Header row: Avatar + Model name ─── */}
      <div className="flex items-center gap-2 mb-2">
        {/* Avatar */}
        <div
          className={`flex-shrink-0 w-7 h-7 rounded-full gradient-btn flex items-center justify-center transition-all duration-300 ${
            isStreaming ? 'streaming-avatar-glow' : ''
          }`}
        >
          <BotIcon size={14} />
        </div>

        {/* Model name */}
        {model && (
          <span
            className="text-[12px] font-mono font-medium truncate"
            style={{ color: 'var(--text-primary)' }}
            title={model}
          >
            {model}
          </span>
        )}

        {/* Streaming indicator */}
        {isStreaming && (
          <span
            className="flex items-center gap-1 text-[10px]"
            style={{ color: 'var(--accent-light)' }}
          >
            <span
              className="w-1 h-1 rounded-full animate-pulse"
              style={{ background: 'var(--accent-light)' }}
            />
            thinking
          </span>
        )}
      </div>

      {/* ─── Message bubble - FULL WIDTH ─── */}
      <div
        className="px-4 py-3 rounded-2xl border text-sm leading-relaxed w-full"
        style={{
          minWidth: 0,
          maxWidth: '100%',
          overflow: 'hidden',
          background: 'var(--bg-card)',
          borderColor: isStreaming
            ? 'var(--accent-primary)'
            : 'var(--border-color)',
          color: 'var(--text-primary)',
          transition: 'border-color 0.4s ease',
        }}
      >
        {/* Attachments */}
        {attachments && attachments.length > 0 && (
          <div className="mb-2 space-y-2">
            {attachments.map((att, idx) => (
              <MessageAttachment key={idx} attachment={att} />
            ))}
          </div>
        )}

        {/* Content */}
        {isLoading ? (
          <TypingDots />
        ) : (
          <div
            className="markdown-body"
            style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={{
                pre({ children }) {
                  const codeElement = Array.isArray(children)
                    ? children[0]
                    : children
                  const className = codeElement?.props?.className || ''
                  const match = className.match(/language-(\w+)/)
                  const language = match ? match[1] : ''
                  return (
                    <CodeBlock language={language} isStreaming={isStreaming}>
                      {children}
                    </CodeBlock>
                  )
                },
              }}
            >
              {content || ''}
            </ReactMarkdown>
            {isStreaming && <span className="streaming-cursor" />}
          </div>
        )}
      </div>

      {/* ─── Copy Button ─── */}
      {showCopyButton && (
        <button
          onClick={handleCopyMessage}
          className="mt-1.5 self-start px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors"
          style={{
            color: copiedMessage ? '#22c55e' : 'var(--text-muted)',
            opacity: copiedMessage ? 1 : 0.7,
          }}
          onMouseEnter={(e) => {
            if (!copiedMessage) {
              e.currentTarget.style.color = 'var(--text-primary)'
              e.currentTarget.style.opacity = '1'
            }
          }}
          onMouseLeave={(e) => {
            if (!copiedMessage) {
              e.currentTarget.style.color = 'var(--text-muted)'
              e.currentTarget.style.opacity = '0.7'
            }
          }}
          aria-label="Copy message"
        >
          {copiedMessage ? (
            <>
              <CheckSmallIcon size={12} />
              Copied!
            </>
          ) : (
            <>
              <CopySmallIcon size={12} />
              Copy
            </>
          )}
        </button>
      )}
    </div>
  )
}

/* ─── Typing Dots ──────────────────────────────────────────────────────────── */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      <span
        className="w-2 h-2 rounded-full animate-bounce"
        style={{ background: 'var(--text-secondary)', animationDelay: '0ms' }}
      />
      <span
        className="w-2 h-2 rounded-full animate-bounce"
        style={{ background: 'var(--text-secondary)', animationDelay: '150ms' }}
      />
      <span
        className="w-2 h-2 rounded-full animate-bounce"
        style={{ background: 'var(--text-secondary)', animationDelay: '300ms' }}
      />
    </div>
  )
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function BotIcon({ size = 20 }) {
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
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <line x1="8" y1="16" x2="8" y2="16" />
      <line x1="16" y1="16" x2="16" y2="16" />
    </svg>
  )
}

function UserIcon({ size = 20 }) {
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
      style={{ color: 'var(--text-secondary)' }}
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function CopySmallIcon({ size = 20 }) {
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
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckSmallIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}