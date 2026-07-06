// src/components/ThemeToggle.js

"use client";

import { useTheme } from "@/hooks/useTheme";

/* ─── Theme Toggle Button ──────────────────────────────────────────────────── */
export default function ThemeToggle({ variant = "default" }) {
  const { theme, toggleTheme, mounted } = useTheme();

  // Avoid hydration mismatch
  if (!mounted) {
    return <div className={variant === "compact" ? "w-8 h-8" : "w-9 h-9"} />;
  }

  const isCompact = variant === "compact";

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={`
        relative rounded-lg overflow-hidden
        flex items-center justify-center
        transition-all duration-300
        ${isCompact ? "w-8 h-8" : "w-9 h-9"}
        bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]
        border border-[var(--border-color)]
        text-[var(--text-secondary)] hover:text-[var(--text-primary)]
      `}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Sun icon (visible in dark mode) */}
        <div
          className={`absolute transition-all duration-500 ${
            theme === "dark"
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 -rotate-90 scale-0"
          }`}
        >
          <SunIcon size={isCompact ? 14 : 16} />
        </div>

        {/* Moon icon (visible in light mode) */}
        <div
          className={`absolute transition-all duration-500 ${
            theme === "light"
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 rotate-90 scale-0"
          }`}
        >
          <MoonIcon size={isCompact ? 14 : 16} />
        </div>
      </div>
    </button>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
function SunIcon({ size = 20 }) {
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
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ size = 20 }) {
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
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
