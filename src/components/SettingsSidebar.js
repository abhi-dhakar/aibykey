// src/components/SettingsSidebar.js

'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  loadSettings,
  saveSettings,
  addSavedModel,
  removeSavedModel,
  updateActiveModel,
  downloadExport,
  importData,
  clearAllChats,
} from '@/lib/storage'

/* ─── Role Templates ───────────────────────────────────────────────────────── */
const PROMPT_TEMPLATES = [
  { label: 'Default', emoji: '💬', prompt: '' },
  {
    label: 'Coder',
    emoji: '💻',
    prompt:
      'You are an expert programmer. Provide clear, well-commented code examples. Explain your reasoning and suggest best practices.',
  },
  {
    label: 'Writer',
    emoji: '✍️',
    prompt:
      'You are a creative writer with a vivid imagination. Craft engaging, descriptive narratives with rich detail.',
  },
  {
    label: 'Concise',
    emoji: '⚡',
    prompt:
      'You are a knowledgeable expert. Answer directly and concisely. Skip pleasantries. Get to the point.',
  },
  {
    label: 'Teacher',
    emoji: '🎓',
    prompt:
      'You are a patient, encouraging teacher. Break down complex concepts into simple, digestible parts.',
  },
  {
    label: 'Friendly',
    emoji: '👋',
    prompt:
      'You are a warm, friendly assistant. Be conversational and approachable.',
  },
  {
    label: 'Translator',
    emoji: '🌐',
    prompt:
      'You are a professional translator. Translate accurately while preserving tone and meaning.',
  },
  {
    label: 'Debug',
    emoji: '🐛',
    prompt:
      'You are an expert debugger. Analyze errors methodically. Ask clarifying questions.',
  },
]

/* ─── Tabs Config ──────────────────────────────────────────────────────────── */
const TABS = [
  { id: 'model', label: 'Model', icon: CpuIcon },
  { id: 'params', label: 'Tuning', icon: SlidersIcon },
  { id: 'prompt', label: 'Role', icon: UserRoleIcon },
  { id: 'data', label: 'Data', icon: DatabaseIcon },
]

export default function SettingsSidebar({
  isOpen,
  onClose,
  onSettingsChange,
  isCollapsed,
  onToggleCollapse,
}) {
  const [settings, setSettings] = useState({
    apiUrl: '',
    apiKey: '',
    model: '',
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: '',
    savedModels: [],
  })
  const [newModelInput, setNewModelInput] = useState('')
  const [showAddModel, setShowAddModel] = useState(false)
  const [toast, setToast] = useState('')
  const [activeTab, setActiveTab] = useState('model')
  const fileInputRef = useRef(null)
  const newModelInputRef = useRef(null)

  useEffect(() => {
    setSettings(loadSettings())
  }, [isOpen])

  useEffect(() => {
    if (showAddModel) newModelInputRef.current?.focus()
  }, [showAddModel])

  function showFlash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  function updateSetting(key, value) {
    const updated = { ...settings, [key]: value }
    setSettings(updated)
    saveSettings(updated)
    onSettingsChange?.()
  }

  function handleSelectModel(model) {
    updateActiveModel(model)
    setSettings(loadSettings())
    onSettingsChange?.()
    showFlash(`Switched model`)
  }

  function handleAddModel() {
    const trimmed = newModelInput.trim()
    if (!trimmed) return
    addSavedModel(trimmed)
    updateActiveModel(trimmed)
    setSettings(loadSettings())
    setNewModelInput('')
    setShowAddModel(false)
    onSettingsChange?.()
    showFlash(`Added ${trimmed}`)
  }

  function handleRemoveModel(model) {
    if (model === settings.model) {
      showFlash('Cannot remove active')
      return
    }
    removeSavedModel(model)
    setSettings(loadSettings())
    showFlash('Removed')
  }

  function handleApplyTemplate(template) {
    updateSetting('systemPrompt', template.prompt)
    showFlash(template.prompt ? `${template.label} applied` : 'Cleared')
  }

  function handleExport(withKey) {
    if (withKey && !confirm('Include API key in export?')) return
    downloadExport({ includeApiKey: withKey })
    showFlash('Downloaded')
  }

  async function handleFileImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      const result = importData(data, {
        mergeChats: true,
        importSettings: true,
      })
      if (result.success) {
        setSettings(loadSettings())
        onSettingsChange?.()
        showFlash(`✓ ${result.chatsAdded} chats added`)
      } else {
        showFlash(`✗ ${result.error}`)
      }
    } catch (err) {
      showFlash(`✗ Invalid file`)
    } finally {
      e.target.value = ''
    }
  }

  function handleClearAllChats() {
    if (confirm('Delete ALL chats? Cannot be undone.')) {
      clearAllChats()
      onSettingsChange?.()
      showFlash('All deleted')
    }
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:relative top-0 right-0 h-full z-50
          flex-shrink-0 border-l flex flex-col
          transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'w-14' : 'w-60'}
        `}
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* ══════════════════════════════════════════
            COLLAPSED VIEW
        ══════════════════════════════════════════ */}
        {isCollapsed ? (
          <div className="flex flex-col h-full py-2">
            <button
              onClick={onToggleCollapse}
              className="mx-auto mb-3 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'var(--bg-hover)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'transparent')
              }
              title="Expand"
            >
              <ChevronLeftIcon size={16} />
            </button>

            <div
              className="mx-3 mb-2 h-px"
              style={{ background: 'var(--border-color)' }}
            />

            {/* Tab icons */}
            <div className="flex-1 space-y-1 py-1">
              {TABS.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      onToggleCollapse()
                      setActiveTab(tab.id)
                    }}
                    className="mx-auto w-9 h-9 rounded-lg flex items-center justify-center transition-colors block relative group"
                    style={{
                      color: 'var(--text-secondary)',
                      background:
                        activeTab === tab.id
                          ? 'var(--bg-hover)'
                          : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--bg-hover)'
                      e.currentTarget.style.color = 'var(--accent-light)'
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== tab.id) {
                        e.currentTarget.style.background = 'transparent'
                      }
                      e.currentTarget.style.color = 'var(--text-secondary)'
                    }}
                    title={tab.label}
                  >
                    <Icon size={14} />
                    {activeTab === tab.id && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
                        style={{ background: 'var(--accent-primary)' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div
              className="border-t pt-2"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <Link
                href="/settings"
                className="mx-auto w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = 'var(--bg-hover)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = 'transparent')
                }
                title="Full Settings"
              >
                <GearIcon size={14} />
              </Link>
            </div>
          </div>
        ) : (
          /* ══════════════════════════════════════════
              EXPANDED VIEW
          ══════════════════════════════════════════ */
          <>
            {/* ─── Header ─── */}
            <div
              className="px-3 py-2.5 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--bg-hover)' }}
                >
                  <SlidersIcon
                    size={13}
                    style={{ color: 'var(--accent-light)' }}
                  />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-xs font-semibold leading-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Settings
                  </p>
                  <p
                    className="text-[10px] leading-tight"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Auto-saved
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 flex-shrink-0">
                <button
                  onClick={onToggleCollapse}
                  className="hidden md:flex w-7 h-7 rounded-md items-center justify-center transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = 'var(--bg-hover)')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = 'transparent')
                  }
                  title="Collapse"
                >
                  <ChevronRightIcon size={14} />
                </button>
                <button
                  onClick={onClose}
                  className="md:hidden w-7 h-7 rounded-md flex items-center justify-center"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-label="Close"
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>

            {/* ─── Tabs ─── */}
            <div
              className="flex border-b px-1.5 pt-1.5"
              style={{ borderColor: 'var(--border-color)' }}
            >
              {TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className="flex-1 flex flex-col items-center gap-0.5 py-2 rounded-t-md transition-all relative"
                    style={{
                      color: isActive
                        ? 'var(--accent-light)'
                        : 'var(--text-muted)',
                      background: isActive ? 'var(--bg-card)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive)
                        e.currentTarget.style.color = 'var(--text-primary)'
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive)
                        e.currentTarget.style.color = 'var(--text-muted)'
                    }}
                  >
                    <Icon size={14} />
                    <span className="text-[9px] font-medium uppercase tracking-wider">
                      {tab.label}
                    </span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t"
                        style={{ background: 'var(--accent-primary)' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* ─── Inline Toast ─── */}
            {toast && (
              <div
                className="mx-2 mt-2 px-2.5 py-1.5 rounded-md text-[11px] fade-in flex items-center gap-1.5"
                style={{
                  background: 'rgba(124, 58, 237, 0.12)',
                  border: '1px solid rgba(124, 58, 237, 0.25)',
                  color: 'var(--accent-light)',
                }}
              >
                <CheckIcon size={10} />
                {toast}
              </div>
            )}

            {/* ─── Tab Content ─── */}
            <div className="flex-1 overflow-y-auto p-3">

              {/* ═══════════ MODEL TAB ═══════════ */}
              {activeTab === 'model' && (
                <div className="space-y-3 fade-in">

                  {/* Active model card */}
                  <div>
                    <p
                      className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Active Model
                    </p>
                    <div
                      className="p-2.5 rounded-lg border relative overflow-hidden"
                      style={{
                        background: 'var(--bg-hover)',
                        borderColor: 'var(--accent-primary)',
                      }}
                    >
                      <div
                        className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-30 -translate-y-6 translate-x-6"
                        style={{ background: 'var(--accent-primary)' }}
                      />
                      <div className="flex items-center gap-2 relative">
                        <div
                          className="w-6 h-6 rounded-md gradient-btn flex items-center justify-center flex-shrink-0"
                        >
                          <CpuIcon size={12} />
                        </div>
                        <p
                          className="text-[11px] font-mono truncate flex-1"
                          style={{ color: 'var(--accent-light)' }}
                        >
                          {settings.model || 'No model selected'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Saved models */}
                  {settings.savedModels?.length > 0 && (
                    <div>
                      <p
                        className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Switch to
                      </p>
                      <div className="space-y-0.5">
                        {settings.savedModels
                          .filter((m) => m !== settings.model)
                          .map((model) => (
                            <div
                              key={model}
                              className="group flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer transition-colors"
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.background =
                                  'var(--bg-hover)')
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.background =
                                  'transparent')
                              }
                              onClick={() => handleSelectModel(model)}
                            >
                              <span
                                className="text-[11px] font-mono truncate flex-1"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {model}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRemoveModel(model)
                                }}
                                className="opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity flex-shrink-0"
                                style={{ color: 'var(--text-muted)' }}
                                title="Remove"
                              >
                                <XIcon size={10} />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Add new model */}
                  <div>
                    {showAddModel ? (
                      <div className="flex gap-1">
                        <input
                          ref={newModelInputRef}
                          type="text"
                          value={newModelInput}
                          onChange={(e) => setNewModelInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddModel()
                            if (e.key === 'Escape') {
                              setShowAddModel(false)
                              setNewModelInput('')
                            }
                          }}
                          placeholder="model-name"
                          className="flex-1 text-[11px] font-mono px-2 py-1.5 rounded-md border outline-none min-w-0"
                          style={{
                            background: 'var(--bg-primary)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <button
                          onClick={handleAddModel}
                          className="px-3 py-1.5 rounded-md text-[11px] font-medium gradient-btn text-white flex-shrink-0"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => {
                            setShowAddModel(false)
                            setNewModelInput('')
                          }}
                          className="px-2 py-1.5 rounded-md text-[11px] border flex-shrink-0"
                          style={{
                            background: 'var(--bg-primary)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <XIcon size={11} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowAddModel(true)}
                        className="w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-md text-[11px] font-medium border transition-colors"
                        style={{
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-secondary)',
                          borderStyle: 'dashed',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor =
                            'var(--accent-primary)'
                          e.currentTarget.style.color = 'var(--accent-light)'
                          e.currentTarget.style.background = 'var(--bg-hover)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor =
                            'var(--border-color)'
                          e.currentTarget.style.color = 'var(--text-secondary)'
                          e.currentTarget.style.background = 'transparent'
                        }}
                      >
                        <PlusIcon size={11} />
                        Add Model
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ═══════════ PARAMETERS TAB ═══════════ */}
              {activeTab === 'params' && (
                <div className="space-y-5 fade-in">

                  {/* Temperature */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <label
                          className="text-[11px] font-semibold block"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Temperature
                        </label>
                        <p
                          className="text-[9px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Randomness / creativity
                        </p>
                      </div>
                      <span
                        className="text-xs font-mono font-semibold px-2 py-1 rounded-md"
                        style={{
                          background: 'var(--bg-hover)',
                          color: 'var(--accent-light)',
                          border: '1px solid var(--accent-primary)',
                        }}
                      >
                        {settings.temperature.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.05"
                      value={settings.temperature}
                      onChange={(e) =>
                        updateSetting('temperature', parseFloat(e.target.value))
                      }
                      className="w-full"
                      style={{ accentColor: 'var(--accent-primary)' }}
                    />
                    <div
                      className="flex justify-between text-[9px] mt-1 font-medium"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span>Precise</span>
                      <span>Balanced</span>
                      <span>Creative</span>
                    </div>
                  </div>

                  <div
                    className="h-px"
                    style={{ background: 'var(--border-color)' }}
                  />

                  {/* Max Tokens */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <label
                          className="text-[11px] font-semibold block"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Max Response
                        </label>
                        <p
                          className="text-[9px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Maximum tokens per reply
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1 mb-2">
                      {[1024, 2048, 4096, 8192].map((val) => (
                        <button
                          key={val}
                          onClick={() => updateSetting('maxTokens', val)}
                          className="py-1.5 rounded-md text-[10px] font-mono font-semibold border transition-colors"
                          style={{
                            background:
                              settings.maxTokens === val
                                ? 'var(--accent-primary)'
                                : 'var(--bg-primary)',
                            borderColor:
                              settings.maxTokens === val
                                ? 'var(--accent-primary)'
                                : 'var(--border-color)',
                            color:
                              settings.maxTokens === val
                                ? 'white'
                                : 'var(--text-secondary)',
                          }}
                        >
                          {val >= 1024 ? `${val / 1024}K` : val}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="128000"
                        value={settings.maxTokens}
                        onChange={(e) =>
                          updateSetting(
                            'maxTokens',
                            parseInt(e.target.value) || 2048,
                          )
                        }
                        className="w-full text-[11px] font-mono px-2 py-1.5 rounded-md border outline-none"
                        style={{
                          background: 'var(--bg-primary)',
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <span
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        tokens
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════ ROLE TAB ═══════════ */}
              {activeTab === 'prompt' && (
                <div className="space-y-3 fade-in">

                  <div>
                    <p
                      className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Presets
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PROMPT_TEMPLATES.map((t) => {
                        const isActive = settings.systemPrompt === t.prompt
                        return (
                          <button
                            key={t.label}
                            onClick={() => handleApplyTemplate(t)}
                            className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[10px] font-medium border transition-all"
                            style={{
                              background: isActive
                                ? 'var(--accent-primary)'
                                : 'var(--bg-primary)',
                              borderColor: isActive
                                ? 'var(--accent-primary)'
                                : 'var(--border-color)',
                              color: isActive
                                ? 'white'
                                : 'var(--text-secondary)',
                            }}
                            title={t.prompt || 'No system prompt'}
                          >
                            <span className="text-sm leading-none">
                              {t.emoji}
                            </span>
                            <span className="truncate">{t.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <p
                        className="text-[9px] uppercase tracking-wider font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Custom Instructions
                      </p>
                      <span
                        className="text-[9px]"
                        style={{ color: 'var(--text-faded)' }}
                      >
                        {settings.systemPrompt.length}
                      </span>
                    </div>
                    <textarea
                      value={settings.systemPrompt}
                      onChange={(e) =>
                        updateSetting('systemPrompt', e.target.value)
                      }
                      placeholder="You are a helpful assistant..."
                      rows={6}
                      className="w-full text-[11px] px-2.5 py-2 rounded-md border outline-none font-mono leading-relaxed"
                      style={{
                        background: 'var(--bg-primary)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-primary)',
                        resize: 'vertical',
                      }}
                    />
                    {settings.systemPrompt && (
                      <button
                        onClick={() => updateSetting('systemPrompt', '')}
                        className="mt-1.5 text-[10px] transition-colors"
                        style={{ color: 'var(--text-muted)' }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = '#ef4444')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = 'var(--text-muted)')
                        }
                      >
                        Clear prompt
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ═══════════ DATA TAB ═══════════ */}
              {activeTab === 'data' && (
                <div className="space-y-3 fade-in">

                  {/* Export section */}
                  <div>
                    <p
                      className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Backup
                    </p>
                    <div className="space-y-1.5">
                      <DataButton
                        icon={<DownloadIcon size={12} />}
                        label="Export Chats"
                        sublabel="JSON without API key"
                        onClick={() => handleExport(false)}
                      />
                      <DataButton
                        icon={<DownloadIcon size={12} />}
                        label="Full Export"
                        sublabel="Includes API key"
                        onClick={() => handleExport(true)}
                        highlight
                      />
                    </div>
                  </div>

                  <div
                    className="h-px"
                    style={{ background: 'var(--border-color)' }}
                  />

                  {/* Import */}
                  <div>
                    <p
                      className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Restore
                    </p>
                    <DataButton
                      icon={<UploadIcon size={12} />}
                      label="Import Chats"
                      sublabel="From JSON file"
                      onClick={() => fileInputRef.current?.click()}
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleFileImport}
                      className="hidden"
                    />
                  </div>

                  <div
                    className="h-px"
                    style={{ background: 'var(--border-color)' }}
                  />

                  {/* Danger zone */}
                  <div>
                    <p
                      className="text-[9px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: '#ef4444' }}
                    >
                      Danger zone
                    </p>
                    <DataButton
                      icon={<TrashIcon size={12} />}
                      label="Delete All Chats"
                      sublabel="Cannot be undone"
                      onClick={handleClearAllChats}
                      danger
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ─── Footer ─── */}
            <div
              className="p-2 border-t"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <Link
                href="/settings"
                className="flex items-center justify-center gap-1.5 px-2 py-2 rounded-md text-[11px] font-medium border transition-colors"
                style={{
                  background: 'var(--bg-primary)',
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-color)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                  e.currentTarget.style.borderColor = 'var(--border-hover)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                }}
              >
                <GearIcon size={11} />
                Advanced Settings
                <ArrowRightIcon size={10} />
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS
═══════════════════════════════════════════════════════════════════════════════ */

function DataButton({
  icon,
  label,
  sublabel,
  onClick,
  danger = false,
  highlight = false,
}) {
  const borderColor = danger
    ? 'rgba(239, 68, 68, 0.3)'
    : highlight
      ? 'rgba(124, 58, 237, 0.3)'
      : 'var(--border-color)'

  const iconColor = danger
    ? '#ef4444'
    : highlight
      ? 'var(--accent-light)'
      : 'var(--accent-light)'

  const labelColor = danger ? '#ef4444' : 'var(--text-primary)'

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md border transition-all text-left"
      style={{
        background: 'var(--bg-primary)',
        borderColor,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--bg-hover)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'var(--bg-primary)'
      }}
    >
      <div
        className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
        style={{
          background: danger
            ? 'rgba(239, 68, 68, 0.1)'
            : 'rgba(124, 58, 237, 0.1)',
          color: iconColor,
        }}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="text-[11px] font-semibold leading-tight"
          style={{ color: labelColor }}
        >
          {label}
        </p>
        <p
          className="text-[9px] leading-tight mt-0.5"
          style={{ color: 'var(--text-muted)' }}
        >
          {sublabel}
        </p>
      </div>
    </button>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function SlidersIcon({ size = 20, style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={style}>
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

function CpuIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" />
      <line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" />
      <line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" />
      <line x1="20" y1="14" x2="23" y2="14" />
      <line x1="1" y1="9" x2="4" y2="9" />
      <line x1="1" y1="14" x2="4" y2="14" />
    </svg>
  )
}

function UserRoleIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M23 11h-6" />
    </svg>
  )
}

function DatabaseIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  )
}

function ChevronLeftIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function ChevronRightIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

function PlusIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function XIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function CloseIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function CheckIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function DownloadIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function UploadIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function TrashIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
    </svg>
  )
}

function GearIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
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