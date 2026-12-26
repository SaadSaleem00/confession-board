'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

export const THEMES = ['light', 'dark', 'midnight', 'warm'];
const DEFAULT_THEME = 'light';

// <html data-theme> is the single source of truth. The inline script in
// layout.js sets it before first paint, and React follows it from there.
const getTheme = () => document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;

function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

function setTheme(next) {
  if (!THEMES.includes(next)) return;
  document.documentElement.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem('theme', next);
  } catch {
    // Storage is blocked: the theme still applies until the page is closed.
  }
}

const ThemeContext = createContext({ theme: DEFAULT_THEME, setTheme, themes: THEMES });

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME);
  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
