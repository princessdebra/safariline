"use client";

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { t as translate, LOCALES } from "@/lib/i18n";

const AppContext = createContext(null);

const THEME_KEY = "safariline:theme";
const LANG_KEY = "safariline:lang";

export function AppProvider({ children }) {
  const [theme, setThemeState] = useState("dark");
  const [lang, setLangState] = useState("en");
  const [booking, setBooking] = useState({ open: false, prefill: null });
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted preferences on mount (client only).
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      const savedLang = window.localStorage.getItem(LANG_KEY);
      if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
      if (savedLang && LOCALES.includes(savedLang)) setLangState(savedLang);
    } catch {
      // localStorage unavailable (private mode, etc.) — fall back to defaults silently.
    }
    setHydrated(true);
  }, []);

  // Reflect theme onto the document root so CSS [data-theme] selectors apply.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "en" ? "sw" : "en"));
  }, []);

  const openBooking = useCallback((prefill = null) => {
    setBooking({ open: true, prefill });
  }, []);

  const closeBooking = useCallback(() => {
    setBooking((prev) => ({ ...prev, open: false }));
  }, []);

  const openPlanner = useCallback(() => setPlannerOpen(true), []);
  const closePlanner = useCallback(() => setPlannerOpen(false), []);
  const togglePlanner = useCallback(() => setPlannerOpen((prev) => !prev), []);

  const t = useCallback((path) => translate(lang, path), [lang]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: setThemeState,
      toggleTheme,
      lang,
      setLang: setLangState,
      toggleLang,
      t,
      hydrated,
      booking,
      openBooking,
      closeBooking,
      plannerOpen,
      openPlanner,
      closePlanner,
      togglePlanner,
    }),
    [theme, toggleTheme, lang, toggleLang, t, hydrated, booking, openBooking, closeBooking, plannerOpen, openPlanner, closePlanner, togglePlanner]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return ctx;
}
