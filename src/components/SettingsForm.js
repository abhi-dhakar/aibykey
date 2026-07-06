// src/components/SettingsForm.js

"use client";

import { useState, useEffect } from "react";
import { saveSettings, loadSettings } from "@/lib/storage";

/* ─── Popular Provider Presets ──────────────────────────────────────────────── */
const PRESETS = [
  {
    label: "OpenAI",
    url: "https://api.openai.com/v1",
    model: "gpt-4o",
  },
  {
    label: "OpenRouter",
    url: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o",
  },
  {
    label: "Groq",
    url: "https://api.groq.com/openai/v1",
    model: "llama3-8b-8192",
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

/* ─── SettingsForm Component ────────────────────────────────────────────────── */
export default function SettingsForm() {
  /* ── State ── */
  const [form, setForm] = useState({
    apiUrl: "",
    apiKey: "",
    model: "",
  });
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  /* ── Load from localStorage on mount ── */
  useEffect(() => {
    const stored = loadSettings();
    setForm(stored);
  }, []);

  /* ── Handle Input Change ── */
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
    setError("");
  }

  /* ── Apply Preset ── */
  function applyPreset(preset) {
    setForm((prev) => ({
      ...prev,
      apiUrl: preset.url,
      model: preset.model,
    }));
    setSaved(false);
    setError("");
  }

  /* ── Save Settings ── */
  function handleSave(e) {
    e.preventDefault();

    // Basic validation
    if (!form.apiUrl.trim()) {
      setError("API URL is required.");
      return;
    }
    if (!form.apiKey.trim()) {
      setError("API Key is required.");
      return;
    }
    if (!form.model.trim()) {
      setError("Model name is required.");
      return;
    }

    // Validate URL format
    try {
      new URL(form.apiUrl);
    } catch {
      setError("Please enter a valid API URL (e.g. https://api.openai.com/v1)");
      return;
    }

    saveSettings(form);
    setSaved(true);
    setError("");

    // Reset saved indicator after 3s
    setTimeout(() => setSaved(false), 3000);
  }

  /* ── Clear Settings ── */
  function handleClear() {
    setForm({ apiUrl: "", apiKey: "", model: "" });
    saveSettings({ apiUrl: "", apiKey: "", model: "" });
    setSaved(false);
    setError("");
  }

  /* ── Render ── */
  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* ── Provider Presets ── */}
      <div className="mb-8">
        <p className="text-sm text-[#a0a0a0] mb-3 font-medium">
          Quick Setup — Select a Provider
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset)}
              className="
                px-3 py-2 rounded-lg text-xs font-medium
                bg-[#1a1a1a] border border-[#2e2e2e]
                text-[#a0a0a0] hover:text-[#f5f5f5]
                hover:border-[#7c3aed] hover:bg-[#1e1e1e]
                transition-all text-left
              "
            >
              <span className="block text-[#f5f5f5] font-semibold mb-0.5">
                {preset.label}
              </span>
              <span className="block truncate text-[#666]">{preset.model}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* API URL */}
        <div>
          <label className="block text-sm font-medium text-[#f5f5f5] mb-2">
            API URL
            <span className="ml-2 text-xs text-[#666] font-normal">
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
          <label className="block text-sm font-medium text-[#f5f5f5] mb-2">
            API Key
            <span className="ml-2 text-xs text-[#666] font-normal">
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
            {/* Toggle visibility */}
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="
                absolute right-3 top-1/2 -translate-y-1/2
                text-[#666] hover:text-[#a0a0a0] transition-colors
              "
              aria-label={showKey ? "Hide API key" : "Show API key"}
            >
              {showKey ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#666]">
            🔒 Your key never leaves your browser. It is sent directly to your
            chosen API.
          </p>
        </div>

        {/* Model */}
        <div>
          <label className="block text-sm font-medium text-[#f5f5f5] mb-2">
            Model
            <span className="ml-2 text-xs text-[#666] font-normal">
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

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-900/20 border border-red-800/50 text-red-400 text-sm">
            <AlertIcon size={16} />
            {error}
          </div>
        )}

        {/* Success Message */}
        {saved && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-900/20 border border-green-800/50 text-green-400 text-sm">
            <CheckIcon size={16} />
            Settings saved successfully!
          </div>
        )}

        {/* Buttons */}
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
            className="
              px-6 py-3 rounded-xl text-sm font-medium
              bg-[#1a1a1a] border border-[#2e2e2e]
              text-[#a0a0a0] hover:text-[#f5f5f5]
              hover:border-[#444] transition-all
            "
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   INLINE SVG ICONS
═══════════════════════════════════════════════════════════════════════════════ */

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
