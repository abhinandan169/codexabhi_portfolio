import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ThemeSettings, LightPreset, DarkPreset, AccentName } from '../types';
import { api, defaultTheme } from '../services/api';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  ACCENT_SWATCH_MAP,
  NIGHT_STYLE_THEMES,
  resolveAccentTokens,
  normalizeHex,
} from '../lib/colors';
import { toast } from 'sonner';

export type VisitorMode = 'day' | 'night' | 'auto';
export type VisitorAccent = AccentName;
export type VisitorNightStyle = 'dark' | 'github' | 'nord' | 'dracula';

export interface VisitorThemePrefs {
  mode: VisitorMode | null;
  accent: VisitorAccent | null;
  nightStyle: VisitorNightStyle | null;
}

interface ThemeContextType {
  theme: ThemeSettings;
  updateTheme: (newTheme: Partial<ThemeSettings>) => Promise<void>;
  toggleDarkMode: () => void;
  applyPreset: (preset: LightPreset, customHex?: string) => Promise<void>;
  applyDarkPreset: (preset: DarkPreset) => Promise<void>;
  visitorMode: VisitorMode;
  visitorAccent: VisitorAccent;
  visitorNightStyle: VisitorNightStyle;
  resolvedIsDark: boolean;
  setVisitorMode: (mode: VisitorMode) => void;
  setVisitorAccent: (accent: VisitorAccent) => void;
  setVisitorNightStyle: (style: VisitorNightStyle) => void;
  resetVisitorTheme: () => void;
  reloadTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const VISITOR_THEME_KEY = 'visitor_theme_settings';
const ADMIN_THEME_CACHE_KEY = 'portfolio_theme_cache';

function readVisitorPrefs(): VisitorThemePrefs {
  try {
    const raw = localStorage.getItem(VISITOR_THEME_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode || null,
        accent: parsed.accent || null,
        nightStyle: parsed.nightStyle || null,
      };
    }
  } catch {
    // ignore storage failures
  }
  return { mode: null, accent: null, nightStyle: null };
}

function saveVisitorPrefs(prefs: VisitorThemePrefs): void {
  try {
    if (!prefs.mode && !prefs.accent && !prefs.nightStyle) {
      localStorage.removeItem(VISITOR_THEME_KEY);
    } else {
      localStorage.setItem(VISITOR_THEME_KEY, JSON.stringify(prefs));
    }
  } catch {
    // ignore storage failures
  }
}

function readCachedAdminTheme(): ThemeSettings {
  try {
    const raw = localStorage.getItem(ADMIN_THEME_CACHE_KEY);
    if (raw) {
      return { ...defaultTheme, ...JSON.parse(raw) };
    }
  } catch {
    // ignore cache errors
  }
  return defaultTheme;
}

function writeCachedAdminTheme(theme: ThemeSettings): void {
  try {
    localStorage.setItem(ADMIN_THEME_CACHE_KEY, JSON.stringify(theme));
  } catch {
    // ignore cache errors
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeSettings>(() => readCachedAdminTheme());
  const [visitorPrefs, setVisitorPrefs] = useState<VisitorThemePrefs>(() => readVisitorPrefs());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const requestSeqRef = React.useRef(0);

  const reloadTheme = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const seq = ++requestSeqRef.current;
    try {
      const fetched = await api.getTheme();
      if (seq !== requestSeqRef.current) return;
      setThemeState(fetched);
      writeCachedAdminTheme(fetched);
    } catch (err) {
      console.warn('Could not load theme from Supabase:', err);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const seq = ++requestSeqRef.current;
    void (async () => {
      try {
        const fetched = await api.getTheme();
        if (seq !== requestSeqRef.current) return;
        setThemeState(fetched);
        writeCachedAdminTheme(fetched);
      } catch (err) {
        console.warn('Could not load theme from Supabase:', err);
      }
    })();
  }, []);

  // Track OS color scheme changes for 'auto' mode
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const canCustomize = theme.allowVisitorCustomization !== false;
  const adminDefaultMode: VisitorMode = theme.defaultMode || (theme.isDark ? 'night' : 'day');
  const adminDefaultAccent: VisitorAccent =
    theme.defaultAccent ||
    (theme.lightPreset === 'custom'
      ? 'custom'
      : ACCENT_SWATCH_MAP[theme.lightPreset]
      ? (theme.lightPreset as AccentName)
      : 'red');

  const adminDefaultNightStyle: VisitorNightStyle =
    theme.darkPreset === 'github' || theme.darkPreset === 'nord' || theme.darkPreset === 'dracula'
      ? theme.darkPreset
      : 'dark';

  const effectiveMode: VisitorMode = canCustomize && visitorPrefs.mode ? visitorPrefs.mode : adminDefaultMode;
  const effectiveAccent: VisitorAccent =
    canCustomize && visitorPrefs.accent ? visitorPrefs.accent : adminDefaultAccent;
  const effectiveNightStyle: DarkPreset =
    canCustomize && visitorPrefs.nightStyle ? visitorPrefs.nightStyle : theme.darkPreset || adminDefaultNightStyle;

  const resolvedIsDark =
    effectiveMode === 'night' ? true : effectiveMode === 'day' ? false : systemPrefersDark;

  useEffect(() => {
    const root = document.documentElement;
    const isEditorial = theme.designVariant === 'editorial';
    const customHex = theme.customAccentHex || theme.primaryColor;
    const tokens = resolveAccentTokens(effectiveAccent, resolvedIsDark, customHex);

    root.dataset.design = isEditorial ? 'editorial' : 'classic';

    if (resolvedIsDark) {
      root.classList.add('dark');
      const darkConfig = isEditorial
        ? {
            bg: '#0E0D0B',
            bgAlt: '#161412',
            text: '#F6F2EA',
            textSec: '#A69E93',
            border: '#2A2622',
            borderSoft: '#1F1C19',
          }
        : NIGHT_STYLE_THEMES[effectiveNightStyle] || NIGHT_STYLE_THEMES.dark;
      root.style.setProperty('--bg', theme.bgOverride || darkConfig.bg);
      root.style.setProperty('--bg-alt', darkConfig.bgAlt);
      root.style.setProperty('--text', theme.textOverride || darkConfig.text);
      root.style.setProperty('--text-secondary', darkConfig.textSec);
      root.style.setProperty('--border', darkConfig.border);
      root.style.setProperty('--border-soft', darkConfig.borderSoft);
      if (isEditorial) {
        root.style.setProperty('--text-muted', '#746C62');
      } else {
        root.style.setProperty('--text-muted', '#6B7280');
      }
    } else {
      root.classList.remove('dark');
      if (isEditorial) {
        root.style.setProperty('--bg', theme.bgOverride || '#FAF6F0');
        root.style.setProperty('--bg-alt', '#F2ECE1');
        root.style.setProperty('--text', theme.textOverride || '#141210');
        root.style.setProperty('--text-secondary', '#575049');
        root.style.setProperty('--text-muted', '#7C7267');
        root.style.setProperty('--border', '#DDD6CB');
        root.style.setProperty('--border-soft', '#EAE4D9');
      } else {
        root.style.setProperty('--bg', theme.bgOverride || '#FFFFFF');
        root.style.setProperty('--bg-alt', '#FAFAFA');
        root.style.setProperty('--text', theme.textOverride || '#111111');
        root.style.setProperty('--text-secondary', '#555555');
        root.style.setProperty('--text-muted', '#888888');
        root.style.setProperty('--border', '#E5E7EB');
        root.style.setProperty('--border-soft', '#F3F4F6');
      }
    }

    root.style.setProperty('--accent', tokens.accent);
    root.style.setProperty('--accent-hover', tokens.accentHover);
    root.style.setProperty('--accent-light', tokens.accentLight);
    root.style.setProperty('--accent-fg', tokens.accentFg);
    root.style.setProperty('--accent-text', tokens.accentText);
    root.style.setProperty('--accent-glow-1', tokens.glow1);
    root.style.setProperty('--accent-glow-2', tokens.glow2);
    root.style.setProperty('--glow-2', tokens.glow2);
    const rawBorder = theme.cardBorderEffect;
    root.dataset.cardBorder =
      rawBorder === 'accent' || rawBorder === 'prism' || rawBorder === 'simple' || rawBorder === 'off'
        ? rawBorder
        : rawBorder
        ? 'prism'
        : 'accent';
    root.dataset.animations = theme.animationsEnabled === false ? 'off' : 'on';

    const fontMap: Record<string, string> = {
      'DM Sans': "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      'Space Grotesk': "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif",
      'Cabinet Grotesk': "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      Satoshi: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      Inter: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      Poppins: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
      Manrope: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
      Roboto: "'Roboto', -apple-system, BlinkMacSystemFont, sans-serif",
      'IBM Plex Mono': "'IBM Plex Mono', 'JetBrains Mono', monospace",
    };
    const fallbackSiteFont = isEditorial ? fontMap['Space Grotesk'] : fontMap['DM Sans'];
    const siteFont = (theme.fontFamily && fontMap[theme.fontFamily]) || fallbackSiteFont;
    const monoChoice = theme.monoFontFamily || (isEditorial ? 'IBM Plex Mono' : 'JetBrains Mono');
    const monoFont =
      monoChoice === 'Same as site'
        ? siteFont
        : monoChoice === 'IBM Plex Mono'
        ? "'IBM Plex Mono', 'JetBrains Mono', monospace"
        : "'JetBrains Mono', monospace";

    root.style.setProperty('--font-heading', siteFont);
    root.style.setProperty('--font-body', siteFont);
    root.style.setProperty('--font-sans', siteFont);
    root.style.setProperty('--font-mono', monoFont);
    document.body.style.fontFamily = siteFont;
    root.style.setProperty('--radius-base', `${isEditorial ? 2 : theme.borderRadius}px`);
  }, [theme, effectiveAccent, effectiveNightStyle, resolvedIsDark]);

  const updateTheme = async (updates: Partial<ThemeSettings>) => {
    const seq = ++requestSeqRef.current;
    const prev = theme;
    const next = { ...theme, ...updates };
    setThemeState(next);
    writeCachedAdminTheme(next);
    try {
      await api.updateTheme(next);
    } catch (err) {
      if (seq === requestSeqRef.current) {
        setThemeState(prev);
        writeCachedAdminTheme(prev);
      }
      const msg = err instanceof Error ? err.message : 'Failed to save theme changes.';
      toast.error(msg);
      throw err;
    }
  };

  const setVisitorMode = (mode: VisitorMode) => {
    setVisitorPrefs((prev) => {
      const next = { ...prev, mode };
      saveVisitorPrefs(next);
      return next;
    });
  };

  const setVisitorAccent = (accent: VisitorAccent) => {
    setVisitorPrefs((prev) => {
      const next = { ...prev, accent };
      saveVisitorPrefs(next);
      return next;
    });
  };

  const setVisitorNightStyle = (nightStyle: VisitorNightStyle) => {
    setVisitorPrefs((prev) => {
      const next: VisitorThemePrefs = {
        ...prev,
        nightStyle,
        mode: prev.mode === 'day' ? 'night' : prev.mode || 'night',
      };
      saveVisitorPrefs(next);
      return next;
    });
  };

  const resetVisitorTheme = () => {
    const empty: VisitorThemePrefs = { mode: null, accent: null, nightStyle: null };
    setVisitorPrefs(empty);
    saveVisitorPrefs(empty);
  };

  const toggleDarkMode = () => {
    const nextMode: VisitorMode = resolvedIsDark ? 'day' : 'night';
    if (canCustomize && window.location.pathname.indexOf('/admin') === -1) {
      setVisitorMode(nextMode);
    } else if (window.location.pathname.indexOf('/admin') === -1) {
      setVisitorMode(nextMode);
    } else {
      void updateTheme({ isDark: !resolvedIsDark, defaultMode: nextMode });
    }
  };

  const applyPreset = async (preset: LightPreset, customHex?: string) => {
    if (preset === 'custom') {
      const normalized = normalizeHex(customHex || theme.customAccentHex || '#E53935') || '#E53935';
      const tokens = resolveAccentTokens('custom', false, normalized);
      await updateTheme({
        lightPreset: 'custom',
        defaultAccent: 'custom',
        customAccentHex: normalized,
        primaryColor: tokens.accent,
        primaryHover: tokens.accentHover,
        primaryLight: tokens.accentLight,
      });
      return;
    }

    const tokens = resolveAccentTokens(preset, false);
    const defaultAccent: AccentName = preset === 'black' ? theme.defaultAccent || 'red' : preset;
    await updateTheme({
      lightPreset: preset,
      defaultAccent,
      primaryColor: tokens.accent,
      primaryHover: tokens.accentHover,
      primaryLight: tokens.accentLight,
    });
  };

  const applyDarkPreset = async (darkPreset: DarkPreset) => {
    await updateTheme({ darkPreset, isDark: true, defaultMode: 'night' });
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: { ...theme, isDark: resolvedIsDark },
        updateTheme,
        toggleDarkMode,
        applyPreset,
        applyDarkPreset,
        visitorMode: effectiveMode,
        visitorAccent: effectiveAccent,
        visitorNightStyle:
          effectiveNightStyle === 'github' || effectiveNightStyle === 'nord' || effectiveNightStyle === 'dracula'
            ? effectiveNightStyle
            : 'dark',
        resolvedIsDark,
        setVisitorMode,
        setVisitorAccent,
        setVisitorNightStyle,
        resetVisitorTheme,
        reloadTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
