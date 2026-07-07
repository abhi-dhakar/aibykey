// src/components/SettingsHeader.js

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isSettingsConfigured, loadSettings } from "@/lib/storage";

/* ─── Settings Header with Live Status ────────────────────────────────────── */
export default function SettingsHeader() {
  const [mounted, setMounted] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    setConfigured(isSettingsConfigured());
    setSettings(loadSettings());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="mb-8">
      {/* Breadcrumb */}
      <div
        className="flex items-center gap-1.5 text-xs mb-6"
        style={{ color: "var(--text-muted)" }}
      >
        <Link href="/" className="transition-colors hover:opacity-70">
          Home
        </Link>
        <ChevronRightIcon size={11} style={{ opacity: 0.5 }} />
        <span style={{ color: "var(--text-secondary)" }}>Settings</span>
      </div>

      {/* Title row with status pill on the right */}
      <div className="flex items-start justify-between gap-6 flex-wrap">
        {/* Left: Title + Description */}
        <div className="flex-1 min-w-0">
          <h1
            className="display-text text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight mb-3"
            style={{ color: "var(--text-primary)" }}
          >
            Settings.{" "}
            <span
              className="font-serif italic font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              Simple.
            </span>
          </h1>
          <p
            className="text-sm sm:text-base leading-relaxed max-w-xl"
            style={{ color: "var(--text-secondary)" }}
          >
            Configure your AI provider and personalize how the assistant
            responds.
          </p>
        </div>

        {/* Right: Status pill + Connection info */}
        <div className="flex flex-col items-start sm:items-end gap-2 flex-shrink-0">
          {/* Status pill */}
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border"
            style={{
              background: configured
                ? "rgba(34, 197, 94, 0.08)"
                : "rgba(148, 163, 184, 0.08)",
              borderColor: configured
                ? "rgba(34, 197, 94, 0.25)"
                : "var(--border-color)",
              color: configured ? "#22c55e" : "var(--text-muted)",
            }}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${configured ? "animate-pulse" : ""}`}
              style={{
                background: configured ? "#22c55e" : "var(--text-muted)",
              }}
            />
            {configured ? "Connected" : "Not connected"}
          </div>

          {/* Compact connection info (only when configured) */}
          {configured && settings && (
            <div
              className="flex flex-wrap items-center justify-start sm:justify-end gap-x-2 gap-y-1 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                {settings.apiUrl?.replace(/^https?:\/\//, "").split("/")[0]}
              </span>
              <span style={{ color: "var(--text-faded)" }}>·</span>
              <span
                className="font-mono truncate max-w-[200px]"
                style={{ color: "var(--text-secondary)" }}
                title={settings.model}
              >
                {settings.model}
              </span>
              <span style={{ color: "var(--text-faded)" }}>·</span>
              <Link
                href="/chat"
                className="inline-flex items-center gap-1 transition-opacity hover:opacity-70"
                style={{ color: "var(--accent-light)" }}
              >
                Open chat
                <ArrowRightIcon size={10} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */

function ChevronRightIcon({ size = 20, style = {} }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function ArrowRightIcon({ size = 20 }) {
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
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
