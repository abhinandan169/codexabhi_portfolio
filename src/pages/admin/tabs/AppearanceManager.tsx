import React, { useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import {
  LightPreset,
  DarkPreset,
  NavbarStyle,
  CursorStyle,
  AnimationSpeed,
  CardBorderEffect,
  EffectStrength,
  DesignVariant,
  FontFamily,
  MonoFontFamily,
} from '../../../types';
import {
  ACCENT_SWATCH_LIST,
  normalizeHex,
  resolveAccentTokens,
  getContrastRatio,
} from '../../../lib/colors';
import { Sun, Moon, Monitor, Check, Users, Palette, LayoutTemplate, Type } from 'lucide-react';
import { toast } from 'sonner';

export const AppearanceManager: React.FC = () => {
  const { theme, updateTheme, toggleDarkMode, applyPreset, applyDarkPreset, resolvedIsDark } = useTheme();
  const [customHexInput, setCustomHexInput] = useState(theme.customAccentHex || theme.primaryColor || '#E53935');
  const [saving, setSaving] = useState(false);

  const darkPresets: { key: DarkPreset; label: string; bg: string }[] = [
    { key: 'dark', label: 'Midnight', bg: '#0B0B0D' },
    { key: 'github', label: 'GitHub', bg: '#0D1117' },
    { key: 'nord', label: 'Nord', bg: '#2E3440' },
    { key: 'dracula', label: 'Dracula', bg: '#282A36' },
  ];

  const currentDefaultMode = theme.defaultMode || (theme.isDark ? 'night' : 'day');
  const currentDefaultAccent = theme.defaultAccent || theme.lightPreset || 'red';
  const currentDesignVariant: DesignVariant =
    theme.designVariant === 'editorial' ? 'editorial' : 'classic';

  const handleSelectDesignVariant = async (variant: DesignVariant) => {
    setSaving(true);
    try {
      if (variant === 'editorial') {
        const burntOrange = '#D95B16';
        const tokens = resolveAccentTokens('custom', false, burntOrange);
        await updateTheme({
          designVariant: 'editorial',
          fontFamily: 'Space Grotesk',
          monoFontFamily: 'IBM Plex Mono',
          defaultAccent: 'custom',
          lightPreset: 'custom',
          customAccentHex: burntOrange,
          primaryColor: tokens.accent,
          primaryHover: tokens.accentHover,
          primaryLight: tokens.accentLight,
        });
        setCustomHexInput(burntOrange);
        toast.success('Switched to Editorial Studio design!');
      } else {
        const redTokens = resolveAccentTokens('red', false);
        await updateTheme({
          designVariant: 'classic',
          fontFamily: 'DM Sans',
          monoFontFamily: 'JetBrains Mono',
          defaultAccent: 'red',
          lightPreset: 'red',
          primaryColor: redTokens.accent,
          primaryHover: redTokens.accentHover,
          primaryLight: redTokens.accentLight,
        });
        toast.success('Switched to Classic Modern design!');
      }
    } catch {
      // handled in ThemeContext
    } finally {
      setSaving(false);
    }
  };

  const handleSelectSwatch = async (key: LightPreset, label: string) => {
    setSaving(true);
    try {
      await applyPreset(key);
      toast.success(`Default color changed to ${label}.`);
    } catch {
      // handled in ThemeContext
    } finally {
      setSaving(false);
    }
  };

  const handleApplyCustomHex = async (hexValue: string) => {
    setCustomHexInput(hexValue);
    const norm = normalizeHex(hexValue);
    if (!norm) {
      toast.error('Enter a valid 6-digit hex color like #E53935.');
      return;
    }
    setSaving(true);
    try {
      await applyPreset('custom', norm);
      toast.success(`Custom accent ${norm} saved!`);
    } catch {
      // handled in ThemeContext
    } finally {
      setSaving(false);
    }
  };

  const activeTokens = resolveAccentTokens(
    currentDefaultAccent,
    resolvedIsDark,
    theme.customAccentHex || theme.primaryColor
  );
  const surfaceBg = resolvedIsDark ? '#0B0B0D' : '#FFFFFF';
  const textRatio = getContrastRatio(activeTokens.accentText, surfaceBg).toFixed(1);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Appearance &amp; Colors
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Pick default accent colors (30 presets or custom hex), night style, and visitor Day/Night mode.
          </p>
        </div>

        <button
          onClick={toggleDarkMode}
          disabled={saving}
          data-testid="appearance-theme-toggle"
          className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
        >
          {theme.isDark ? <Sun size={16} /> : <Moon size={16} />}
          <span>Switch to {theme.isDark ? 'Day' : 'Night'} Mode</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Portfolio Design Style Switcher */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutTemplate size={18} className="text-[var(--accent)]" />
                <div>
                  <h3 className="font-heading font-bold text-base text-[var(--text)]">
                    Portfolio Design Style
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Switch your full portfolio look, font pairing, and hero layout anytime.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono uppercase text-[var(--accent-text)] font-semibold">
                {currentDesignVariant === 'editorial' ? 'Editorial' : 'Classic'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Classic Modern */}
              <button
                type="button"
                disabled={saving}
                data-testid="design-variant-classic"
                onClick={() => void handleSelectDesignVariant('classic')}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col gap-3 ${
                  currentDesignVariant === 'classic'
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-light)] bg-[var(--bg-alt)]'
                    : 'border-[var(--border)] hover:border-[var(--text-muted)]'
                }`}
              >
                <div className="w-full h-24 rounded-lg border border-black/10 overflow-hidden bg-white p-3 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <div className="w-16 h-2 rounded-full bg-red-500/80" />
                    <div className="w-24 h-3 rounded bg-neutral-900" />
                    <div className="w-14 h-4 rounded-full bg-red-600 mt-2" />
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-rose-400 border-2 border-white shadow-sm" />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-[var(--text)] block">
                      Classic Modern
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      DM Sans · Rounded pills · Circular photo hero
                    </span>
                  </div>
                  {currentDesignVariant === 'classic' && (
                    <Check size={16} className="text-[var(--accent-text)] shrink-0 mt-0.5" />
                  )}
                </div>
              </button>

              {/* Editorial Studio */}
              <button
                type="button"
                disabled={saving}
                data-testid="design-variant-editorial"
                onClick={() => void handleSelectDesignVariant('editorial')}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col gap-3 ${
                  currentDesignVariant === 'editorial'
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-light)] bg-[var(--bg-alt)]'
                    : 'border-[var(--border)] hover:border-[var(--text-muted)]'
                }`}
              >
                <div className="w-full h-24 rounded-[2px] border border-[#DDD6CB] overflow-hidden bg-[#FAF6F0] p-3 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="w-14 h-1.5 rounded-full bg-[#D95B16]/70" />
                    <div className="w-20 h-3 rounded-[1px] bg-[#141210]" />
                    <div className="w-16 h-3 rounded-[1px] bg-[#C45111]" />
                    <div className="w-14 h-3.5 rounded-[1px] bg-[#141210] mt-1.5" />
                  </div>
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-[#D95B16]/40" />
                    <div className="absolute inset-2 rounded-full border border-[#D95B16]/60" />
                    <span className="font-mono text-[10px] font-bold text-[#141210]/45">AK</span>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-[var(--text)] block">
                      Editorial Studio
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Space Grotesk + IBM Plex Mono · Cream/Obsidian · Orbit rings
                    </span>
                  </div>
                  {currentDesignVariant === 'editorial' && (
                    <Check size={16} className="text-[var(--accent-text)] shrink-0 mt-0.5" />
                  )}
                </div>
              </button>
            </div>

            {/* Font Family Selectors (Site + Labels/Mono) */}
            <div className="pt-3 border-t border-[var(--border-soft)] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Type size={14} className="text-[var(--accent)]" />
                  <label
                    htmlFor="font-family-select"
                    className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
                  >
                    Site Font (All Headings &amp; Body)
                  </label>
                </div>
                <select
                  id="font-family-select"
                  data-testid="font-family-select"
                  value={theme.fontFamily || 'DM Sans'}
                  onChange={async (e) => {
                    const font = e.target.value as FontFamily;
                    try {
                      await updateTheme({ fontFamily: font });
                      toast.success(`Site font changed to ${font}.`);
                    } catch {
                      // handled in ThemeContext
                    }
                  }}
                  className="input-x text-xs"
                >
                  <option value="DM Sans">DM Sans (Classic)</option>
                  <option value="Space Grotesk">Space Grotesk (Editorial)</option>
                  <option value="Inter">Inter (Clean Sans)</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Manrope">Manrope</option>
                  <option value="Roboto">Roboto</option>
                  <option value="IBM Plex Mono">IBM Plex Mono (Full Mono)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Type size={14} className="text-[var(--accent)]" />
                  <label
                    htmlFor="mono-font-family-select"
                    className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
                  >
                    Labels &amp; Mono Font
                  </label>
                </div>
                <select
                  id="mono-font-family-select"
                  data-testid="mono-font-family-select"
                  value={
                    theme.monoFontFamily ||
                    (currentDesignVariant === 'editorial' ? 'IBM Plex Mono' : 'JetBrains Mono')
                  }
                  onChange={async (e) => {
                    const monoFont = e.target.value as MonoFontFamily;
                    try {
                      await updateTheme({ monoFontFamily: monoFont });
                      toast.success(`Labels font changed to ${monoFont}.`);
                    } catch {
                      // handled in ThemeContext
                    }
                  }}
                  className="input-x text-xs"
                >
                  <option value="JetBrains Mono">JetBrains Mono (Classic)</option>
                  <option value="IBM Plex Mono">IBM Plex Mono (Editorial)</option>
                  <option value="Same as site">Same as Site Font (100% Unified)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Visitor Defaults & Controls */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-[var(--accent)]" />
                <h3 className="font-heading font-bold text-base text-[var(--text)]">
                  Default Theme for Visitors
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                AA Contrast: {textRatio}:1
              </span>
            </div>

            {/* Default Mode */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Default mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'day', label: 'Day', icon: <Sun size={15} /> },
                    { key: 'night', label: 'Night', icon: <Moon size={15} /> },
                    { key: 'auto', label: 'Auto (Device)', icon: <Monitor size={15} /> },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      try {
                        await updateTheme({
                          defaultMode: item.key,
                          isDark: item.key === 'night' ? true : item.key === 'day' ? false : theme.isDark,
                        });
                        toast.success(`Default mode set to ${item.label}.`);
                      } catch {
                        // error shown by updateTheme
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                      currentDefaultMode === item.key
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 30 Accent Color Swatches */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Accent Color Presets ({ACCENT_SWATCH_LIST.length} Colors)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {ACCENT_SWATCH_LIST.map((preset) => {
                  const selected = currentDefaultAccent === preset.key;
                  const displayHex = resolvedIsDark ? preset.nightHex : preset.dayHex;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSelectSwatch(preset.key, preset.name)}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                        selected
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent-light)] bg-[var(--bg-alt)]'
                          : 'border-[var(--border)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full border border-black/10 shadow-xs shrink-0"
                          style={{ backgroundColor: displayHex }}
                        />
                        <span className="text-xs font-semibold text-[var(--text)] truncate">
                          {preset.name}
                        </span>
                      </div>
                      {selected && <Check size={13} className="text-[var(--accent-text)] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Hex Color Picker */}
            <div className="p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette size={15} className="text-[var(--accent)]" />
                  <span className="text-xs font-bold text-[var(--text)]">Custom Hex Accent</span>
                </div>
                {currentDefaultAccent === 'custom' && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[var(--accent-light)] text-[var(--accent-text)] font-bold">
                    Active
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="color"
                  aria-label="Pick custom accent color"
                  value={normalizeHex(customHexInput) || '#E53935'}
                  onChange={(e) => setCustomHexInput(e.target.value.toUpperCase())}
                  className="w-11 h-10 rounded-lg border border-[var(--border)] cursor-pointer bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={customHexInput}
                  onChange={(e) => setCustomHexInput(e.target.value)}
                  placeholder="#E53935"
                  maxLength={7}
                  className="input-x text-xs font-mono w-32"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleApplyCustomHex(customHexInput)}
                  className="btn-secondary text-xs !py-2 !px-4"
                >
                  Apply Custom Color
                </button>
              </div>
            </div>

            {/* Let visitors change theme colors switch */}
            <label className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <div>
                <span className="text-sm font-semibold text-[var(--text)] block">
                  Allow visitors to switch Day / Night mode
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  Accent color and night style stay locked to your Admin choices.
                </span>
              </div>
              <input
                type="checkbox"
                checked={theme.allowVisitorCustomization !== false}
                onChange={async (e) => {
                  try {
                    await updateTheme({ allowVisitorCustomization: e.target.checked });
                    toast.success(
                      e.target.checked
                        ? 'Visitors can switch Day / Night mode.'
                        : 'Mode is now fixed to your default.'
                    );
                  } catch {
                    // handled
                  }
                }}
                data-testid="allow-visitor-customization-toggle"
                className="w-5 h-5 accent-[var(--accent)] rounded shrink-0"
              />
            </label>
          </div>

          {/* Night Mode Style Presets */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Default Night Style
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {darkPresets.map((dp) => (
                <button
                  key={dp.key}
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await applyDarkPreset(dp.key);
                      toast.success(`Applied ${dp.label} night style!`);
                    } catch {
                      // handled
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                    theme.darkPreset === dp.key
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent-light)] bg-[var(--bg-alt)]'
                      : 'border-[var(--border)] hover:border-[var(--text-muted)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full border border-white/20 shadow-xs"
                      style={{ backgroundColor: dp.bg }}
                    />
                    <span className="text-xs font-semibold text-[var(--text)]">{dp.label}</span>
                  </div>
                  {theme.darkPreset === dp.key && <Check size={14} className="text-[var(--accent-text)]" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Layout & Motion */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Layout &amp; Bar</h3>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Card Corner Roundness
                </label>
                <span className="font-mono text-xs font-bold text-[var(--accent-text)]">
                  {theme.borderRadius}px
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={theme.borderRadius}
                onChange={(e) => void updateTheme({ borderRadius: Number(e.target.value) })}
                className="w-full accent-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Top Navbar Style
              </label>
              <select
                value={theme.navbarStyle}
                onChange={(e) => void updateTheme({ navbarStyle: e.target.value as NavbarStyle })}
                className="input-x text-xs"
              >
                <option value="blur">Blurred Glass (Default)</option>
                <option value="solid">Solid Color</option>
                <option value="transparent">Clear at Top</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Mouse Cursor Style
              </label>
              <select
                value={theme.cursorStyle}
                onChange={(e) => void updateTheme({ cursorStyle: e.target.value as CursorStyle })}
                className="input-x text-xs"
              >
                <option value="default">Normal Arrow</option>
                <option value="dot">Small Dot</option>
                <option value="glow">Soft Glow</option>
              </select>
            </div>
          </div>

          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Animations</h3>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Turn on animations</span>
              <input
                type="checkbox"
                checked={theme.animationsEnabled}
                onChange={(e) => void updateTheme({ animationsEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Animation Speed
              </label>
              <select
                value={theme.animationSpeed}
                onChange={(e) => void updateTheme({ animationSpeed: e.target.value as AnimationSpeed })}
                className="input-x text-xs"
              >
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
                <option value="slow">Slow</option>
              </select>
            </div>
          </div>

          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Glow Borders &amp; 3D Effects
            </h3>

            <div>
              <label
                htmlFor="card-border-effect-select"
                className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2"
              >
                Card border effect
              </label>
              <select
                id="card-border-effect-select"
                data-testid="card-border-effect-select"
                value={
                  theme.cardBorderEffect === 'accent' ||
                  theme.cardBorderEffect === 'prism' ||
                  theme.cardBorderEffect === 'simple' ||
                  theme.cardBorderEffect === 'off'
                    ? theme.cardBorderEffect
                    : theme.cardBorderEffect
                    ? 'prism'
                    : 'accent'
                }
                onChange={async (e) => {
                  const val = e.target.value as CardBorderEffect;
                  try {
                    await updateTheme({ cardBorderEffect: val });
                    toast.success('Card border effect updated.');
                  } catch {
                    // handled
                  }
                }}
                className="input-x text-xs"
              >
                <option value="accent">Accent glow (default)</option>
                <option value="prism">Prism colors</option>
                <option value="simple">Simple border only</option>
                <option value="off">Off</option>
              </select>
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-[var(--text)] block">3D effects</span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Card tilt, icon depth, and magnetic cursor buttons.
                </span>
              </div>
              <input
                type="checkbox"
                data-testid="effects-3d-toggle"
                checked={theme.effects3dEnabled !== false}
                onChange={async (e) => {
                  try {
                    await updateTheme({ effects3dEnabled: e.target.checked });
                    toast.success(
                      e.target.checked ? '3D effects turned on.' : '3D effects turned off.'
                    );
                  } catch {
                    // handled
                  }
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded shrink-0"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-[var(--text)] block">3D hero scene</span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Floating Three.js geometry around the hero photo (desktop &ge; 1024px).
                </span>
              </div>
              <input
                type="checkbox"
                data-testid="hero-3d-scene-toggle"
                disabled={theme.effects3dEnabled === false}
                checked={theme.effects3dEnabled !== false && theme.hero3dEnabled !== false}
                onChange={async (e) => {
                  try {
                    await updateTheme({ hero3dEnabled: e.target.checked });
                    toast.success(
                      e.target.checked ? '3D hero scene turned on.' : '3D hero scene turned off.'
                    );
                  } catch {
                    // handled
                  }
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded shrink-0 disabled:opacity-50"
              />
            </label>

            <div>
              <label
                id="effect-strength-label"
                className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2"
              >
                Effect strength
              </label>
              <div
                role="group"
                aria-labelledby="effect-strength-label"
                data-testid="effect-strength-selector"
                className="grid grid-cols-3 gap-2"
              >
                {(
                  [
                    { key: 'low', label: 'Low' },
                    { key: 'medium', label: 'Medium' },
                    { key: 'high', label: 'High' },
                  ] as const
                ).map((opt) => {
                  const active = (theme.effectStrength || 'medium') === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={theme.effects3dEnabled === false || saving}
                      data-testid={`effect-strength-${opt.key}`}
                      aria-pressed={active}
                      onClick={async () => {
                        try {
                          await updateTheme({ effectStrength: opt.key as EffectStrength });
                          toast.success(`Effect strength set to ${opt.label}.`);
                        } catch {
                          // handled
                        }
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all disabled:opacity-50 ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent-text)]'
                          : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
                Adjusts tilt angle, magnetic pull, and 3D hero motion intensity.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
