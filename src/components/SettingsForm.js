// src/components/SettingsForm.js

"use client";

import { useState, useEffect, useRef } from "react";
import {
  saveSettings,
  loadSettings,
  clearAllChats,
  downloadExport,
  importData,
} from "@/lib/storage";

/* ─── Popular Provider Presets ──────────────────────────────────────────────── */
const PRESETS = [
  { label: "OpenAI", url: "https://api.openai.com/v1", model: "gpt-4o" },
  {
    label: "OpenRouter",
    url: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o",
  },
  {
    label: "Groq",
    url: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
  },
  {
    label: "Together AI",
    url: "https://api.together.xyz/v1",
    model: "mistralai/Mixtral-8x7B-Instruct-v0.1",
  },
  {
    label: "DeepSeek",
    url: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  {
    label: "Ollama (Local)",
    url: "http://localhost:11434/v1",
    model: "llama3",
  },
];

/* ─── System Prompt Templates ──────────────────────────────────────────────── */
const PROMPT_TEMPLATES = [
  { label: "Default", prompt: "" },
  {
    label: "Coding Assistant",
    prompt:
      "You are an expert programmer. Provide clear, well-commented code examples. Explain your reasoning and suggest best practices. Prefer modern syntax and idioms.",
  },
  {
    label: "Creative Writer",
    prompt:
      "You are a creative writer with a vivid imagination. Craft engaging, descriptive narratives with rich detail and compelling characters.",
  },
  {
    label: "Concise Expert",
    prompt:
      "You are a knowledgeable expert. Answer directly and concisely. Skip pleasantries. Get to the point.",
  },
  {
    label: "Teacher",
    prompt:
      "You are a patient, encouraging teacher. Break down complex concepts into simple, digestible parts. Use analogies and examples. Check understanding.",
  },
  {
    label: "Friendly Assistant",
    prompt:
      "You are a warm, friendly assistant. Be conversational and approachable. Show genuine interest in helping.",
  },
];

export default function SettingsForm() {
  const [form, setForm] = useState({
    apiUrl: "",
    apiKey: "",
    model: "",
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: "",
  });
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    const stored = loadSettings();
    setForm(stored);
  }, []);

  function handleChange(e) {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? parseFloat(value) : value;
    setForm((prev) => ({ ...prev, [name]: parsedValue }));
    setSaved(false);
    setError("");
  }

  function applyPreset(preset) {
    setForm((prev) => ({ ...prev, apiUrl: preset.url, model: preset.model }));
    setSaved(false);
    setError("");
  }

  function applyPromptTemplate(template) {
    setForm((prev) => ({ ...prev, systemPrompt: template.prompt }));
    setSaved(false);
  }

  function handleSave(e) {
    e.preventDefault();

    if (!form.apiUrl.trim()) return setError("API URL is required.");
    if (!form.apiKey.trim()) return setError("API Key is required.");
    if (!form.model.trim()) return setError("Model name is required.");

    try {
      new URL(form.apiUrl);
    } catch {
      return setError("Please enter a valid API URL");
    }

    saveSettings(form);
    setSaved(true);
    setError("");
    setTimeout(() => setSaved(false), 3000);
  }

  function handleClear() {
    if (confirm("Clear all settings? Your saved chats will remain.")) {
      const cleared = {
        apiUrl: "",
        apiKey: "",
        model: "",
        temperature: 0.7,
        maxTokens: 2048,
        systemPrompt: "",
      };
      setForm(cleared);
      saveSettings(cleared);
      setSaved(false);
      setError("");
    }
  }

  /* ─── Export ─── */
  function handleExport(withKey = false) {
    if (withKey) {
      if (
        !confirm("This will include your API key in the export file. Continue?")
      )
        return;
    }
    downloadExport({ includeApiKey: withKey });
    setImportMessage(
      `Exported successfully${withKey ? " (with API key)" : ""}`,
    );
    setTimeout(() => setImportMessage(""), 3000);
  }

  /* ─── Import ─── */
  function handleImportClick() {
    fileInputRef.current?.click();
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
        setImportMessage(
          `✓ Imported ${result.chatsAdded} chats${result.settingsImported ? " and settings" : ""}`,
        );
        // Reload settings into form
        setForm(loadSettings());
      } else {
        setImportMessage(`✗ Import failed: ${result.error}`);
      }
    } catch (err) {
      setImportMessage(`✗ Invalid file: ${err.message}`);
    } finally {
      e.target.value = ""; // reset input
      setTimeout(() => setImportMessage(""), 5000);
    }
  }

  /* ─── Clear All Chats ─── */
  function handleClearAllChats() {
    if (confirm("Delete ALL chat history? This cannot be undone.")) {
      clearAllChats();
      setImportMessage("✓ All chats deleted");
      setTimeout(() => setImportMessage(""), 3000);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* ── Provider Presets ── */}
      <div className="mb-8">
        <p
          className="text-sm mb-3 font-medium"
          style={{ color: "var(--text-secondary)" }}
        >
          Quick Setup — Select a Provider
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left"
              style={{
                background: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                color: "var(--text-secondary)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-primary)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-color)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              <span
                className="block font-semibold mb-0.5"
                style={{ color: "var(--text-primary)" }}
              >
                {preset.label}
              </span>
              <span
                className="block truncate"
                style={{ color: "var(--text-muted)" }}
              >
                {preset.model}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* API URL */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            API URL
            <span
              className="ml-2 text-xs font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              (OpenAI-compatible endpoint)
            </span>
          </label>
          <input
            type="url"
            name="apiUrl"
            value={form.apiUrl}
            onChange={handleChange}
            placeholder="https://api.openai.com/v1"
            className="custom-input"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {/* API Key */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            API Key
            <span
              className="ml-2 text-xs font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              (stored locally only)
            </span>
          </label>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              name="apiKey"
              value={form.apiKey}
              onChange={handleChange}
              placeholder="sk-xxxxxxxxxxxxxxxx"
              className="custom-input pr-12"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--text-secondary)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--text-muted)")
              }
            >
              {showKey ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          </div>
          <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            🔒 Your key never leaves your browser. It is sent directly to your
            chosen API.
          </p>
        </div>

        {/* Model */}
        <div>
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Model
            <span
              className="ml-2 text-xs font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              (exact model name)
            </span>
          </label>
          <input
            type="text"
            name="model"
            value={form.model}
            onChange={handleChange}
            placeholder="gpt-4o"
            className="custom-input"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {/* ─── Advanced Toggle ─── */}
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between p-3 rounded-lg border transition-colors"
          style={{
            background: "var(--bg-secondary)",
            borderColor: "var(--border-color)",
            color: "var(--text-primary)",
          }}
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <SlidersIcon size={16} />
            Advanced Settings
          </span>
          <ChevronIcon size={16} className={showAdvanced ? "rotate-180" : ""} />
        </button>

        {/* ─── Advanced Panel ─── */}
        {showAdvanced && (
          <div
            className="space-y-6 fade-in-up p-5 rounded-lg border"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
            }}
          >
            {/* Temperature */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  className="text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Temperature
                </label>
                <span
                  className="text-sm font-mono px-2 py-0.5 rounded"
                  style={{
                    background: "var(--bg-hover)",
                    color: "var(--accent-light)",
                  }}
                >
                  {form.temperature.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                name="temperature"
                min="0"
                max="2"
                step="0.05"
                value={form.temperature}
                onChange={handleChange}
                className="w-full accent-purple-500"
                style={{ accentColor: "var(--accent-primary)" }}
              />
              <div
                className="flex justify-between text-xs mt-1"
                style={{ color: "var(--text-muted)" }}
              >
                <span>0 · Precise</span>
                <span>1 · Balanced</span>
                <span>2 · Creative</span>
              </div>
              <p
                className="text-xs mt-2"
                style={{ color: "var(--text-muted)" }}
              >
                Lower = more deterministic. Higher = more random/creative.
              </p>
            </div>

            {/* Max Tokens */}
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                Max Tokens
                <span
                  className="ml-2 text-xs font-normal"
                  style={{ color: "var(--text-muted)" }}
                >
                  (response length limit)
                </span>
              </label>
              <input
                type="number"
                name="maxTokens"
                value={form.maxTokens}
                onChange={handleChange}
                min="1"
                max="128000"
                step="1"
                className="custom-input"
              />
              <p
                className="text-xs mt-1.5"
                style={{ color: "var(--text-muted)" }}
              >
                Typical: 2048 (short), 4096 (medium), 8192+ (long)
              </p>
            </div>

            {/* System Prompt */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  className="text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  System Prompt
                </label>
                <span
                  className="text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {form.systemPrompt.length} chars
                </span>
              </div>

              {/* Template pills */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PROMPT_TEMPLATES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => applyPromptTemplate(t)}
                    className="px-2.5 py-1 rounded-full text-xs border transition-colors"
                    style={{
                      background:
                        form.systemPrompt === t.prompt
                          ? "var(--accent-primary)"
                          : "var(--bg-primary)",
                      borderColor:
                        form.systemPrompt === t.prompt
                          ? "var(--accent-primary)"
                          : "var(--border-color)",
                      color:
                        form.systemPrompt === t.prompt
                          ? "white"
                          : "var(--text-secondary)",
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <textarea
                name="systemPrompt"
                value={form.systemPrompt}
                onChange={handleChange}
                placeholder="You are a helpful assistant..."
                rows={4}
                className="custom-input font-mono text-xs"
                style={{ resize: "vertical" }}
              />
              <p
                className="text-xs mt-1.5"
                style={{ color: "var(--text-muted)" }}
              >
                Sets the AI's persona and behavior. Applied to every new
                message.
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="flex items-center gap-2 p-3 rounded-lg text-sm"
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#ef4444",
            }}
          >
            <AlertIcon size={16} />
            {error}
          </div>
        )}

        {/* Success */}
        {saved && (
          <div
            className="flex items-center gap-2 p-3 rounded-lg text-sm"
            style={{
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              color: "#22c55e",
            }}
          >
            <CheckIcon size={16} />
            Settings saved successfully!
          </div>
        )}

        {/* Save Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="gradient-btn flex-1 py-3 px-6 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <SaveIcon size={16} />
            Save Settings
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-6 py-3 rounded-xl text-sm font-medium border transition-all"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            Clear
          </button>
        </div>
      </form>

      {/* ═══════════════════════════════════════════════════════════
          DATA MANAGEMENT SECTION
      ═══════════════════════════════════════════════════════════ */}
      <div
        className="mt-10 pt-8 border-t"
        style={{ borderColor: "var(--border-color)" }}
      >
        <h3
          className="text-sm font-semibold mb-4 flex items-center gap-2"
          style={{ color: "var(--text-primary)" }}
        >
          <DatabaseIcon size={16} />
          Data Management
        </h3>

        {/* Import feedback */}
        {importMessage && (
          <div
            className="mb-4 p-3 rounded-lg text-xs fade-in"
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-color)",
              color: "var(--text-primary)",
            }}
          >
            {importMessage}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Export */}
          <button
            type="button"
            onClick={() => handleExport(false)}
            className="p-4 rounded-lg border text-left transition-all"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <DownloadIcon
                size={14}
                style={{ color: "var(--accent-light)" }}
              />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Export Chats
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Download all chats and settings as JSON (API key excluded)
            </p>
          </button>

          {/* Export with key */}
          <button
            type="button"
            onClick={() => handleExport(true)}
            className="p-4 rounded-lg border text-left transition-all"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <DownloadIcon
                size={14}
                style={{ color: "var(--accent-light)" }}
              />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Full Export
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Includes API key. Use for backup only.
            </p>
          </button>

          {/* Import */}
          <button
            type="button"
            onClick={handleImportClick}
            className="p-4 rounded-lg border text-left transition-all"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <UploadIcon size={14} style={{ color: "var(--accent-light)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Import Chats
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Restore from a previously exported JSON file
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
            />
          </button>

          {/* Clear all chats */}
          <button
            type="button"
            onClick={handleClearAllChats}
            className="p-4 rounded-lg border text-left transition-all"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "rgba(239, 68, 68, 0.3)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <TrashIcon size={14} className="text-red-400" />
              <span className="text-sm font-medium text-red-400">
                Delete All Chats
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Permanently remove all conversation history
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function EyeIcon({ size = 20 }) {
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOffIcon({ size = 20 }) {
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
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
function SaveIcon({ size = 20 }) {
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
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
function AlertIcon({ size = 20 }) {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function SlidersIcon({ size = 20 }) {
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
      className={`transition-transform ${className}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function DownloadIcon({ size = 20, style = {} }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
function UploadIcon({ size = 20, style = {} }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
function TrashIcon({ size = 20, className = "" }) {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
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
