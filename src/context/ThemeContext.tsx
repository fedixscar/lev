"use client";

import React, { createContext, useContext, useEffect, useState, useTransition } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextType {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "levania_theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("dark");
  const [mounted, setMounted] = useState(false);
  const [, startTransition] = useTransition();

  const applyTheme = (targetTheme: ThemePreference) => {
    if (typeof window === "undefined") return;

    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark =
      targetTheme === "dark" ||
      (targetTheme === "system" ? true : false) && systemDark !== undefined;
    const resolved: ResolvedTheme =
      targetTheme === "light" ? "light" : "dark";

    setResolvedTheme(resolved);

    const root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
      root.style.colorScheme = "light";
    }

    let meta = document.querySelector('meta[name="color-scheme"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "color-scheme";
      document.head.appendChild(meta);
    }
    meta.content = resolved === "dark" ? "dark light" : "light dark";
    void isDark;
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      const initialTheme: ThemePreference = stored === "light" ? "light" : "dark";
      setThemeState(initialTheme);
      applyTheme(initialTheme);
    } catch {
      applyTheme("dark");
    }
    setMounted(true);
  }, []);

  const setTheme = (newTheme: ThemePreference) => {
    startTransition(() => {
      const normalized: ThemePreference = newTheme === "light" ? "light" : "dark";
      setThemeState(normalized);
      applyTheme(normalized);
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    });
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: mounted ? theme : "dark",
        resolvedTheme: mounted ? resolvedTheme : "dark",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
