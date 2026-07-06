// src/hooks/useTheme.js

"use client";

import { useEffect, useState } from "react";

const THEME_KEY = "uai_theme";

/**
 * Custom hook to manage light/dark theme
 * Persists to localStorage and applies to <html> element
 */
export function useTheme() {
  const [theme, setTheme] = useState("dark");
  const [mounted, setMounted] = useState(false);

  /* Load theme on mount */
  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY);
    const initial = stored || "dark";
    setTheme(initial);
    applyTheme(initial);
    setMounted(true);
  }, []);

  /* Apply theme to <html> */
  function applyTheme(newTheme) {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (newTheme === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else {
      root.classList.remove("light");
      root.classList.add("dark");
    }
    root.setAttribute("data-theme", newTheme);
  }

  /* Toggle theme */
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  /* Set specific theme */
  function changeTheme(newTheme) {
    setTheme(newTheme);
    applyTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
  }

  return { theme, toggleTheme, changeTheme, mounted };
}
