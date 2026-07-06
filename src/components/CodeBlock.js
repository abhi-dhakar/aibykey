// src/components/CodeBlock.js

"use client";

import { useState } from "react";

/* ─── Code Block with Language Label + Copy Button ────────────────────────── */
export default function CodeBlock({ language, children }) {
  const [copied, setCopied] = useState(false);

  /* Extract raw text from children (react-markdown passes React nodes) */
  const rawCode = extractText(children);

  /* Copy to clipboard */
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  return (
    <div className="code-block-wrapper">
      {/* Header with language + copy button */}
      <div className="code-block-header">
        <span>{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className={`copy-btn ${copied ? "copied" : ""}`}
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <CheckIcon size={12} />
              Copied
            </>
          ) : (
            <>
              <CopyIcon size={12} />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Actual code (children is the highlighted <pre><code>) */}
      {children}
    </div>
  );
}

/* ─── Helper: Recursively extract plain text from React nodes ─────────────── */
function extractText(node) {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node?.props?.children) return extractText(node.props.children);
  return "";
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function CopyIcon({ size = 20 }) {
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
