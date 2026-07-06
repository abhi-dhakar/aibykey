// src/components/ChatInput.js

'use client'

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { isFileSupported, readFile, MAX_FILE_SIZE } from '@/lib/fileHandler'
import { FilePreviewChip } from './FilePreview'
import { PaperclipIcon, SendIcon, AlertIcon } from './FileIcons'

const ChatInput = forwardRef(function ChatInput({ onSend, disabled = false, maxWidth = 'max-w-3xl' }, ref) {
  const [input, setInput] = useState('')
  const [attachments, setAttachments] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')

  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
  }))

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  async function handleFiles(fileList) {
    setFileError('')
    const files = Array.from(fileList)

    if (attachments.length + files.length > 5) {
      setFileError('Maximum 5 files at a time')
      return
    }

    for (const file of files) {
      if (!isFileSupported(file)) {
        setFileError(`Unsupported: ${file.name}`)
        continue
      }
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`Too large: ${file.name}`)
        continue
      }

      try {
        const readFileData = await readFile(file)
        setAttachments((prev) => [...prev, readFileData])
      } catch (err) {
        setFileError(err.message)
      }
    }
  }

  function onFileInputChange(e) {
    if (e.target.files?.length) handleFiles(e.target.files)
    e.target.value = ''
  }

  function onDragOver(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  function onDragLeave(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  function onDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files)
  }

  function onPaste(e) {
    const items = e.clipboardData?.items
    if (!items) return

    const files = []
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file') {
        const file = items[i].getAsFile()
        if (file) files.push(file)
      }
    }
    if (files.length > 0) {
      e.preventDefault()
      handleFiles(files)
    }
  }

  function removeAttachment(index) {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSend() {
    const trimmed = input.trim()
    if ((!trimmed && attachments.length === 0) || disabled) return

    onSend(trimmed, attachments)
    setInput('')
    setAttachments([])
    setFileError('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const hasContent = input.trim() || attachments.length > 0

  return (
    <div
      className="px-3 sm:px-4 pb-3 pt-1 relative"
      style={{ background: 'var(--bg-primary)' }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Drag overlay */}
      {isDragging && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center rounded-lg border-2 border-dashed m-2"
          style={{
            background: 'rgba(124, 58, 237, 0.1)',
            borderColor: 'var(--accent-primary)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="text-center">
            <p className="text-base font-semibold" style={{ color: 'var(--accent-light)' }}>
              Drop files here
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Images, PDFs, or text files
            </p>
          </div>
        </div>
      )}

      <div className={`${maxWidth} mx-auto transition-all duration-300`}>

        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5 fade-in">
            {attachments.map((file, index) => (
              <FilePreviewChip
                key={index}
                file={file}
                onRemove={() => removeAttachment(index)}
              />
            ))}
          </div>
        )}

        {/* File error */}
        {fileError && (
          <div
            className="mb-2 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
            }}
          >
            <AlertIcon size={12} />
            <span className="flex-1">{fileError}</span>
            <button
              onClick={() => setFileError('')}
              className="opacity-70 hover:opacity-100"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        {/* ═══════════════════════════════════════
            COMPACT INPUT ROW
        ═══════════════════════════════════════ */}
        <div
          className="relative flex items-end gap-1.5 border rounded-xl px-2 py-1.5 transition-all"
          style={{
            background: 'var(--bg-secondary)',
            borderColor: isDragging ? 'var(--accent-primary)' : 'var(--border-color)',
            opacity: disabled ? 0.6 : 1,
          }}
        >
          {/* Attach button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              if (!disabled) {
                e.currentTarget.style.color = 'var(--text-primary)'
                e.currentTarget.style.background = 'var(--bg-hover)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)'
              e.currentTarget.style.background = 'transparent'
            }}
            aria-label="Attach file"
            title="Attach file"
          >
            <PaperclipIcon size={16} />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.txt,.md,.json,.csv,.js,.py,.html,.css,.xml"
            onChange={onFileInputChange}
            className="hidden"
          />

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={onPaste}
            placeholder={
              disabled
                ? 'Waiting...'
                : attachments.length > 0
                ? 'Add a message...'
                : 'Type your message...'
            }
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed max-h-[160px] py-1.5 px-1"
            style={{ color: 'var(--text-primary)' }}
          />

          {/* Send button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!hasContent || disabled}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all"
            style={
              hasContent && !disabled
                ? { background: 'var(--accent-primary)', color: 'white' }
                : {
                    background: 'var(--bg-hover)',
                    color: 'var(--text-muted)',
                    cursor: 'not-allowed',
                  }
            }
            aria-label="Send message"
          >
            <SendIcon size={14} />
          </button>
        </div>

        {/* Keyboard hints — DESKTOP ONLY */}
        <div
          className="hidden sm:flex items-center justify-center gap-1.5 mt-1.5 text-[10px]"
          style={{ color: 'var(--text-faded)' }}
        >
          <kbd className="!py-0 !px-1 !text-[9px]">Enter</kbd>
          <span>send</span>
          <span style={{ opacity: 0.5 }}>·</span>
          <kbd className="!py-0 !px-1 !text-[9px]">Shift</kbd>
          <span>+</span>
          <kbd className="!py-0 !px-1 !text-[9px]">Enter</kbd>
          <span>new line</span>
        </div>
      </div>
    </div>
  )
})

export default ChatInput