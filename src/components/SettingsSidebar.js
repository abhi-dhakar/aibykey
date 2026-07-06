// src/components/SettingsSidebar.js

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  loadSettings,
  saveSettings,
  addSavedModel,
  removeSavedModel,
  updateActiveModel,
  downloadExport,
  importData,
  clearAllChats,
} from "@/lib/storage";

const PROMPT_TEMPLATES = [
  { label: "Default", prompt: "" },
  {
    label: "Coder",
    prompt:
      "You are an expert programmer. Provide clear, well-commented code examples. Explain your reasoning and suggest best practices.",
  },
  {
    label: "Writer",
    prompt:
      "You are a creative writer with a vivid imagination. Craft engaging, descriptive narratives with rich detail.",
  },
  {
    label: "Concise",
    prompt:
      "You are a knowledgeable expert. Answer directly and concisely. Skip pleasantries. Get to the point.",
  },
  {
    label: "Teacher",
    prompt:
      "You are a patient, encouraging teacher. Break down complex concepts into simple, digestible parts.",
  },
  {
    label: "Friendly",
    prompt:
      "You are a warm, friendly assistant. Be conversational and approachable.",
  },
  {
    label: "Translator",
    prompt:
      "You are a professional translator. Translate accurately while preserving tone and meaning.",
  },
  {
    label: "Debug",
    prompt:
      "You are an expert debugger. Analyze errors methodically. Ask clarifying questions.",
  },
];

export default function SettingsSidebar({
  isOpen,
  onClose,
  onSettingsChange,
  isCollapsed,
  onToggleCollapse,
}) {
  const [settings, setSettings] = useState({
    apiUrl: "",
    apiKey: "",
    model: "",
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: "",
    savedModels: [],
  });
  const [newModelInput, setNewModelInput] = useState("");
  const [showAddModel, setShowAddModel] = useState(false);
  const [toast, setToast] = useState("");
  const [expandedSection, setExpandedSection] = useState("model");
  const fileInputRef = useRef(null);
  const newModelInputRef = useRef(null);

  useEffect(() => {
    setSettings(loadSettings());
  }, [isOpen]);

  useEffect(() => {
    if (showAddModel) newModelInputRef.current?.focus();
  }, [showAddModel]);

  function showFlash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  function updateSetting(key, value) {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
    onSettingsChange?.();
  }

  function handleSelectModel(model) {
    updateActiveModel(model);
    setSettings(loadSettings());
    onSettingsChange?.();
    showFlash(`Switched to ${model}`);
  }

  function handleAddModel() {
    const trimmed = newModelInput.trim();
    if (!trimmed) return;
    addSavedModel(trimmed);
    updateActiveModel(trimmed);
    setSettings(loadSettings());
    setNewModelInput("");
    setShowAddModel(false);
    onSettingsChange?.();
    showFlash(`Added ${trimmed}`);
  }

  function handleRemoveModel(model) {
    if (model === settings.model) {
      showFlash("Cannot remove active model");
      return;
    }
    removeSavedModel(model);
    setSettings(loadSettings());
    showFlash("Model removed");
  }

  function handleApplyTemplate(template) {
    updateSetting("systemPrompt", template.prompt);
    showFlash(template.prompt ? `Applied: ${template.label}` : "Cleared");
  }

  function handleExport(withKey) {
    if (withKey && !confirm("Include API key in export?")) return;
    downloadExport({ includeApiKey: withKey });
    showFlash("Downloaded");
  }

  async function handleFileImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const result = importData(data, {
        mergeChats: true,
        importSettings: true,
      });
      if (result.success) {
        setSettings(loadSettings());
        onSettingsChange?.();
        showFlash(`✓ Imported ${result.chatsAdded} chats`);
      } else {
        showFlash(`✗ ${result.error}`);
      }
    } catch (err) {
      showFlash(`✗ Invalid file`);
    } finally {
      e.target.value = "";
    }
  }

  function handleClearAllChats() {
    if (confirm("Delete ALL chats? Cannot be undone.")) {
      clearAllChats();
      onSettingsChange?.();
      showFlash("All chats deleted");
    }
  }

  return (
    <>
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
          ${isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"}
          ${isCollapsed ? "w-14" : "w-60"}
        `}
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border-color)",
        }}
      >
        {/* ══════════════════════════════════════════
            COLLAPSED VIEW (Icons Only)
        ══════════════════════════════════════════ */}
        {isCollapsed ? (
          <div className="flex flex-col h-full py-2">
            {/* Expand button */}
            <button
              onClick={onToggleCollapse}
              className="mx-auto mb-2 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--bg-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
              title="Expand settings"
            >
              <ChevronLeftIcon size={16} />
            </button>

            <div
              className="mx-2 my-1 h-px"
              style={{ background: "var(--border-color)" }}
            />

            {/* Section jump icons */}
            <div className="flex-1 space-y-1 py-1">
              <CollapsedIconButton
                icon={<CpuIcon size={14} />}
                label="Model"
                onClick={() => {
                  onToggleCollapse();
                  setExpandedSection("model");
                }}
              />
              <CollapsedIconButton
                icon={<SlidersIcon size={14} />}
                label="Parameters"
                onClick={() => {
                  onToggleCollapse();
                  setExpandedSection("params");
                }}
              />
              <CollapsedIconButton
                icon={<UserRoleIcon size={14} />}
                label="Role / Prompt"
                onClick={() => {
                  onToggleCollapse();
                  setExpandedSection("prompt");
                }}
              />
              <CollapsedIconButton
                icon={<DatabaseIcon size={14} />}
                label="Data"
                onClick={() => {
                  onToggleCollapse();
                  setExpandedSection("data");
                }}
              />
            </div>

            {/* Footer icon */}
            <div
              className="border-t pt-2"
              style={{ borderColor: "var(--border-color)" }}
            >
              <Link
                href="/settings"
                className="mx-auto w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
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
            {/* Header */}
            <div
              className="p-2.5 border-b flex items-center justify-between"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--bg-hover)" }}
                >
                  <SlidersIcon
                    size={12}
                    style={{ color: "var(--accent-light)" }}
                  />
                </div>
                <span
                  className="font-semibold text-xs truncate"
                  style={{ color: "var(--text-primary)" }}
                >
                  Quick Settings
                </span>
              </div>

              <div className="flex items-center gap-0.5 flex-shrink-0">
                {/* Collapse (desktop) */}
                <button
                  onClick={onToggleCollapse}
                  className="hidden md:flex w-7 h-7 rounded-md items-center justify-center transition-colors"
                  style={{ color: "var(--text-secondary)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                  title="Collapse"
                >
                  <ChevronRightIcon size={14} />
                </button>
                {/* Close (mobile) */}
                <button
                  onClick={onClose}
                  className="md:hidden w-7 h-7 rounded-md flex items-center justify-center"
                  style={{ color: "var(--text-secondary)" }}
                  aria-label="Close"
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>

            {/* Toast */}
            {toast && (
              <div
                className="mx-2 mt-2 px-2 py-1.5 rounded-md text-[11px] fade-in flex items-center gap-1.5"
                style={{
                  background: "rgba(124, 58, 237, 0.15)",
                  border: "1px solid rgba(124, 58, 237, 0.3)",
                  color: "var(--accent-light)",
                }}
              >
                <CheckIcon size={10} />
                {toast}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {/* MODEL */}
              <Section
                title="Model"
                icon={<CpuIcon size={11} />}
                expanded={expandedSection === "model"}
                onToggle={() =>
                  setExpandedSection(
                    expandedSection === "model" ? null : "model",
                  )
                }
              >
                <div
                  className="mb-2 p-2 rounded-md border"
                  style={{
                    background: "var(--bg-hover)",
                    borderColor: "var(--accent-primary)",
                  }}
                >
                  <p
                    className="text-[9px] uppercase tracking-wider font-semibold mb-0.5"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Active
                  </p>
                  <p
                    className="text-[11px] font-mono truncate"
                    style={{ color: "var(--accent-light)" }}
                  >
                    {settings.model || "None"}
                  </p>
                </div>

                {settings.savedModels?.length > 0 && (
                  <div className="space-y-0.5 mb-2">
                    {settings.savedModels
                      .filter((m) => m !== settings.model)
                      .map((model) => (
                        <div
                          key={model}
                          className="group flex items-center justify-between px-2 py-1 rounded-md cursor-pointer transition-colors"
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background =
                              "var(--bg-hover)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                          onClick={() => handleSelectModel(model)}
                        >
                          <span
                            className="text-[11px] font-mono truncate flex-1"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {model}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveModel(model);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity flex-shrink-0"
                            style={{ color: "var(--text-muted)" }}
                          >
                            <XIcon size={9} />
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                {showAddModel ? (
                  <div className="flex gap-1 mt-1.5">
                    <input
                      ref={newModelInputRef}
                      type="text"
                      value={newModelInput}
                      onChange={(e) => setNewModelInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddModel();
                        if (e.key === "Escape") {
                          setShowAddModel(false);
                          setNewModelInput("");
                        }
                      }}
                      placeholder="model-name"
                      className="flex-1 text-[11px] font-mono px-1.5 py-1 rounded border outline-none min-w-0"
                      style={{
                        background: "var(--bg-primary)",
                        borderColor: "var(--accent-primary)",
                        color: "var(--text-primary)",
                      }}
                    />
                    <button
                      onClick={handleAddModel}
                      className="px-2 py-1 rounded text-[11px] font-medium gradient-btn text-white flex-shrink-0"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddModel(true)}
                    className="w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium border transition-colors mt-1.5"
                    style={{
                      borderColor: "var(--border-color)",
                      color: "var(--text-secondary)",
                      borderStyle: "dashed",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor =
                        "var(--accent-primary)";
                      e.currentTarget.style.color = "var(--accent-light)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border-color)";
                      e.currentTarget.style.color = "var(--text-secondary)";
                    }}
                  >
                    <PlusIcon size={10} />
                    Add Model
                  </button>
                )}
              </Section>

              {/* PARAMETERS */}
              <Section
                title="Parameters"
                icon={<SlidersIcon size={11} />}
                expanded={expandedSection === "params"}
                onToggle={() =>
                  setExpandedSection(
                    expandedSection === "params" ? null : "params",
                  )
                }
              >
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      className="text-[11px] font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Temperature
                    </label>
                    <span
                      className="text-[11px] font-mono px-1.5 rounded"
                      style={{
                        background: "var(--bg-hover)",
                        color: "var(--accent-light)",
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
                      updateSetting("temperature", parseFloat(e.target.value))
                    }
                    className="w-full"
                    style={{ accentColor: "var(--accent-primary)" }}
                  />
                  <div
                    className="flex justify-between text-[9px] mt-0.5"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span>0</span>
                    <span>1</span>
                    <span>2</span>
                  </div>
                </div>

                <div>
                  <label
                    className="block text-[11px] font-medium mb-1"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Max Tokens
                  </label>
                  <div className="grid grid-cols-4 gap-1 mb-1.5">
                    {[1024, 2048, 4096, 8192].map((val) => (
                      <button
                        key={val}
                        onClick={() => updateSetting("maxTokens", val)}
                        className="py-1 rounded text-[10px] font-mono border transition-colors"
                        style={{
                          background:
                            settings.maxTokens === val
                              ? "var(--accent-primary)"
                              : "var(--bg-primary)",
                          borderColor:
                            settings.maxTokens === val
                              ? "var(--accent-primary)"
                              : "var(--border-color)",
                          color:
                            settings.maxTokens === val
                              ? "white"
                              : "var(--text-secondary)",
                        }}
                      >
                        {val >= 1024 ? `${val / 1024}k` : val}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="128000"
                    value={settings.maxTokens}
                    onChange={(e) =>
                      updateSetting(
                        "maxTokens",
                        parseInt(e.target.value) || 2048,
                      )
                    }
                    className="w-full text-[11px] px-1.5 py-1 rounded border outline-none"
                    style={{
                      background: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </Section>

              {/* ROLE / SYSTEM PROMPT */}
              <Section
                title="Role"
                icon={<UserRoleIcon size={11} />}
                expanded={expandedSection === "prompt"}
                onToggle={() =>
                  setExpandedSection(
                    expandedSection === "prompt" ? null : "prompt",
                  )
                }
              >
                <div className="grid grid-cols-2 gap-1 mb-2">
                  {PROMPT_TEMPLATES.map((t) => {
                    const isActive = settings.systemPrompt === t.prompt;
                    return (
                      <button
                        key={t.label}
                        onClick={() => handleApplyTemplate(t)}
                        className="px-1.5 py-1 rounded text-[10px] font-medium border transition-colors truncate"
                        style={{
                          background: isActive
                            ? "var(--accent-primary)"
                            : "var(--bg-primary)",
                          borderColor: isActive
                            ? "var(--accent-primary)"
                            : "var(--border-color)",
                          color: isActive ? "white" : "var(--text-secondary)",
                        }}
                        title={t.prompt || "No system prompt"}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <textarea
                  value={settings.systemPrompt}
                  onChange={(e) =>
                    updateSetting("systemPrompt", e.target.value)
                  }
                  placeholder="Custom instructions..."
                  rows={4}
                  className="w-full text-[11px] px-2 py-1.5 rounded border outline-none font-mono"
                  style={{
                    background: "var(--bg-primary)",
                    borderColor: "var(--border-color)",
                    color: "var(--text-primary)",
                    resize: "vertical",
                  }}
                />
                <p
                  className="text-[9px] mt-0.5"
                  style={{ color: "var(--text-muted)" }}
                >
                  {settings.systemPrompt.length} chars
                </p>
              </Section>

              {/* DATA */}
              <Section
                title="Data"
                icon={<DatabaseIcon size={11} />}
                expanded={expandedSection === "data"}
                onToggle={() =>
                  setExpandedSection(expandedSection === "data" ? null : "data")
                }
              >
                <div className="space-y-1">
                  <SidebarButton
                    icon={<DownloadIcon size={11} />}
                    label="Export"
                    sublabel="No API key"
                    onClick={() => handleExport(false)}
                  />
                  <SidebarButton
                    icon={<DownloadIcon size={11} />}
                    label="Full Export"
                    sublabel="With API key"
                    onClick={() => handleExport(true)}
                  />
                  <SidebarButton
                    icon={<UploadIcon size={11} />}
                    label="Import"
                    sublabel="From JSON"
                    onClick={() => fileInputRef.current?.click()}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                  <SidebarButton
                    icon={<TrashIcon size={11} />}
                    label="Delete All"
                    sublabel="All chats"
                    onClick={handleClearAllChats}
                    danger
                  />
                </div>
              </Section>
            </div>

            {/* Footer */}
            <div
              className="p-1.5 border-t"
              style={{ borderColor: "var(--border-color)" }}
            >
              <Link
                href="/settings"
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium border transition-colors"
                style={{
                  background: "var(--bg-primary)",
                  color: "var(--text-secondary)",
                  borderColor: "var(--border-color)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "var(--text-primary)";
                  e.currentTarget.style.borderColor = "var(--border-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "var(--text-secondary)";
                  e.currentTarget.style.borderColor = "var(--border-color)";
                }}
              >
                <GearIcon size={11} />
                Full Settings
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/* ─── Sub-components ───────────────────────────────────────────────────────── */

function Section({ title, icon, expanded, onToggle, children }) {
  return (
    <div className="border-b" style={{ borderColor: "var(--border-color)" }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-2.5 py-2 transition-colors"
        style={{ color: "var(--text-primary)" }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "var(--bg-hover)")
        }
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <div className="flex items-center gap-1.5">
          <span style={{ color: "var(--accent-light)" }}>{icon}</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            {title}
          </span>
        </div>
        <ChevronIcon
          size={10}
          className={`transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && <div className="px-2.5 pb-2.5 fade-in">{children}</div>}
    </div>
  );
}

function SidebarButton({ icon, label, sublabel, onClick, danger = false }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-start gap-1.5 p-1.5 rounded-md border transition-colors text-left"
      style={{
        background: "var(--bg-primary)",
        borderColor: danger ? "rgba(239, 68, 68, 0.3)" : "var(--border-color)",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = "var(--bg-hover)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.background = "var(--bg-primary)")
      }
    >
      <span
        className="mt-0.5 flex-shrink-0"
        style={{ color: danger ? "#ef4444" : "var(--accent-light)" }}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className="text-[11px] font-medium"
          style={{ color: danger ? "#ef4444" : "var(--text-primary)" }}
        >
          {label}
        </p>
        <p className="text-[9px]" style={{ color: "var(--text-muted)" }}>
          {sublabel}
        </p>
      </div>
    </button>
  );
}

function CollapsedIconButton({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="mx-auto w-9 h-9 rounded-lg flex items-center justify-center transition-colors block"
      style={{ color: "var(--text-secondary)" }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-hover)";
        e.currentTarget.style.color = "var(--accent-light)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = "var(--text-secondary)";
      }}
      title={label}
    >
      {icon}
    </button>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function SlidersIcon({ size = 20, style = {} }) {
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
  );
}
function CpuIcon({ size = 20 }) {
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
  );
}
function UserRoleIcon({ size = 20 }) {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M23 11h-6" />
    </svg>
  );
}
function DatabaseIcon({ size = 20 }) {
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
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}
function ChevronIcon({ size = 20, className = "" }) {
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
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function ChevronLeftIcon({ size = 20 }) {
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
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ChevronRightIcon({ size = 20 }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function PlusIcon({ size = 20 }) {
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
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function XIcon({ size = 20 }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function CloseIcon({ size = 20 }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function CheckIcon({ size = 20 }) {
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
  );
}
function DownloadIcon({ size = 20 }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
function UploadIcon({ size = 20 }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
function TrashIcon({ size = 20 }) {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
    </svg>
  );
}
function GearIcon({ size = 20 }) {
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
