"use client";

import { useLayoutEffect } from "react";
import { themeStorageKey } from "./theme-preference";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  useLayoutEffect(() => {
    let savedTheme: string | null;
    try {
      savedTheme = window.localStorage.getItem(themeStorageKey);
    } catch (error) {
      console.error("Could not read the theme preference.", error);
      return;
    }

    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
    }
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const currentTheme: Theme =
      root.dataset.theme === "light" || root.dataset.theme === "dark"
        ? root.dataset.theme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    const nextTheme = currentTheme === "light" ? "dark" : "light";

    root.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  }

  return (
    <button
      aria-label="Toggle light and dark theme"
      className="theme-toggle"
      onClick={toggleTheme}
      title="Toggle light and dark theme"
      type="button"
    >
      <svg
        aria-hidden="true"
        className="theme-toggle-icon"
        fill="none"
        focusable="false"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    </button>
  );
}
