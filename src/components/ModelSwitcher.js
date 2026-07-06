// src/components/ModelSwitcher.js

"use client";

import { useState, useEffect, useRef } from "react";
import {
  loadSettings,
  updateActiveModel,
  addSavedModel,
  removeSavedModel,
} from "@/lib/storage";

/* ─── Quick Model Switcher Dropdown ────────────────────────────────────────── */
export default function ModelSwitcher({ currentModel, onModelChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [savedModels, setSavedModels] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [showAddInput, setShowAddInput] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const settings = loadSettings();
    const models = settings.savedModels || [];
    // Ensure current model is in the list
    if (currentModel && !models.includes(currentModel)) {
      models.push(currentModel);
    }
    setSavedModels(models);
  }, [currentModel]);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setShowAddInput(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [isOpen]);

  useEffect(() => {
    if (showAddInput) inputRef.current?.focus();
  }, [showAddInput]);

  function handleSelectModel(model) {
    updateActiveModel(model);
    onModelChange?.(model);
    setIsOpen(false);
  }

  function handleAddModel() {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    addSavedModel(trimmed);
    setSavedModels((prev) => [...prev.filter((m) => m !== trimmed), trimmed]);
    setInputValue("");
    setShowAddInput(false);
    handleSelectModel(trimmed);
  }

  function handleRemove(model, e) {
    e.stopPropagation();
    if (model === currentModel) return;
    removeSavedModel(model);
    setSavedModels((prev) => prev.filter((m) => m !== model));
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 min-w-0 group"
        title="Switch model"
      >
        <div className="min-w-0">
          <p
            className="text-sm font-semibold leading-tight truncate flex items-center gap-1"
            style={{ color: "var(--text-primary)" }}
          >
            {currentModel || "Select model"}
            <ChevronDownIcon
              size={12}
              className={`transition-transform opacity-60 group-hover:opacity-100 ${isOpen ? "rotate-180" : ""}`}
            />
          </p>
        </div>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute top-full left-0 mt-2 w-72 rounded-xl border shadow-2xl overflow-hidden scale-in z-50"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--border-color)",
          }}
        >
          <div
            className="p-2 border-b"
            style={{ borderColor: "var(--border-color)" }}
          >
            <p
              className="text-[10px] uppercase tracking-wider font-semibold px-2 py-1"
              style={{ color: "var(--text-muted)" }}
            >
              Recent Models
            </p>
          </div>

          <div className="max-h-64 overflow-y-auto p-1">
            {savedModels.length === 0 ? (
              <p
                className="text-xs text-center py-4"
                style={{ color: "var(--text-muted)" }}
              >
                No saved models yet
              </p>
            ) : (
              savedModels.map((model) => {
                const isActive = model === currentModel;
                return (
                  <div
                    key={model}
                    onClick={() => handleSelectModel(model)}
                    className="group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors"
                    style={{
                      background: isActive ? "var(--bg-hover)" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "var(--bg-hover)";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span
                      className="text-xs truncate font-mono flex items-center gap-2"
                      style={{
                        color: isActive
                          ? "var(--accent-light)"
                          : "var(--text-primary)",
                      }}
                    >
                      {isActive && <CheckIcon size={12} />}
                      {model}
                    </span>
                    {!isActive && (
                      <button
                        onClick={(e) => handleRemove(model, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity"
                        style={{ color: "var(--text-muted)" }}
                        aria-label="Remove"
                      >
                        <XIcon size={10} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Add new */}
          <div
            className="p-2 border-t"
            style={{ borderColor: "var(--border-color)" }}
          >
            {showAddInput ? (
              <div className="flex gap-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddModel();
                    if (e.key === "Escape") {
                      setShowAddInput(false);
                      setInputValue("");
                    }
                  }}
                  placeholder="model-name"
                  className="flex-1 text-xs font-mono px-2 py-1.5 rounded border outline-none"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor: "var(--accent-primary)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  onClick={handleAddModel}
                  className="px-3 py-1.5 rounded text-xs font-medium gradient-btn text-white"
                >
                  Add
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddInput(true)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <PlusIcon size={12} />
                Add another model
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function ChevronDownIcon({ size = 20, className = "" }) {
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
      className={className}
    >
      <polyline points="6 9 12 15 18 9" />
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
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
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
