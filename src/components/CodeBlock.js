// src/components/CodeBlock.js

"use client";

import { useState, useRef, useEffect } from "react";

/* ─── Code Block with Language Label + Copy Button + Scroll Indicator ─────── */
export default function CodeBlock({ language, children, isStreaming = false }) {
  const [copied, setCopied] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [scrolledRight, setScrolledRight] = useState(false);
  const preRef = useRef(null);

  const rawCode = extractText(children);

  /* Check if code block is scrollable */
  useEffect(() => {
    const checkScroll = () => {
      const el = preRef.current?.querySelector("pre");
      if (!el) return;
      const isScrollable = el.scrollWidth > el.clientWidth;
      setCanScroll(isScrollable);

      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 5;
      setScrolledRight(atEnd);
    };

    checkScroll();

    const el = preRef.current?.querySelector("pre");
    if (el) {
      el.addEventListener("scroll", checkScroll);
      const observer = new ResizeObserver(checkScroll);
      observer.observe(el);

      return () => {
        el.removeEventListener("scroll", checkScroll);
        observer.disconnect();
      };
    }
  }, [children]);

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
    <div
      className={`code-block-wrapper ${isStreaming ? "code-block-streaming" : ""}`}
      ref={preRef}
    >
      {/* Header — shimmer sweep while streaming */}
      <div className={`code-block-header ${isStreaming ? "code-block-header-streaming" : ""}`}>
        <div className="flex items-center gap-2">
          {isStreaming ? (
            /* Live streaming badge */
            <span className="code-block-live-badge">
              <span className="code-block-live-dot" />
              {language || "code"}
            </span>
          ) : (
            <>
              <span>{language || "code"}</span>
              {canScroll && (
                <span
                  className="text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 normal-case font-normal"
                  style={{
                    background: "rgba(124, 58, 237, 0.15)",
                    color: "var(--accent-light)",
                    letterSpacing: 0,
                  }}
                  title="Scroll horizontally to see more"
                >
                  <ScrollIcon size={9} />
                  scroll
                </span>
              )}
            </>
          )}
        </div>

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

      {/* Code content */}
      <div style={{ position: "relative" }}>
        <pre>{children}</pre>
        {/* Scanning light beam — only while streaming */}
        {isStreaming && <div className="code-scan-beam" />}
      </div>

      {/* Right fade indicator when there's more to scroll */}
      {canScroll && !scrolledRight && (
        <div
          className="absolute right-0 pointer-events-none"
          style={{
            top: "40px",
            bottom: "14px",
            width: "32px",
            background:
              "linear-gradient(to right, transparent, var(--bg-code))",
            zIndex: 1,
          }}
        />
      )}
    </div>
  );
}

/* ─── Helper: Extract plain text from React nodes ──────────────────────────── */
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

function ScrollIcon({ size = 20 }) {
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
      <polyline points="9 18 15 12 9 6" transform="translate(6 0)" />
    </svg>
  );
}
