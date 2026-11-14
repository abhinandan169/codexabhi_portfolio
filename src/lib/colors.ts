export type AccentPresetKey =
  | 'red'
  | 'blue'
  | 'green'
  | 'purple'
  | 'orange'
  | 'teal'
  | 'cyan'
  | 'indigo'
  | 'pink'
  | 'rose'
  | 'amber'
  | 'lime'
  | 'sky'
  | 'fuchsia'
  | 'slate'
  | 'black'
  | 'custom';

export interface AccentPaletteEntry {
  key: Exclude<AccentPresetKey, 'custom' | 'black'>;
  name: string;
  dayHex: string;
  dayHover: string;
  dayLight: string;
  nightHex: string;
  nightHover: string;
  nightLight: string;
}

export const ACCENT_SWATCHES: AccentPaletteEntry[] = [
  {
    key: 'red',
    name: 'Red',
    dayHex: '#E53935',
    dayHover: '#C62828',
    dayLight: '#FFEBEE',
    nightHex: '#EF5350',
    nightHover: '#F44336',
    nightLight: 'rgba(239, 83, 80, 0.14)',
  },
  {
    key: 'blue',
    name: 'Blue',
    dayHex: '#2563EB',
    dayHover: '#1D4ED8',
    dayLight: '#EFF6FF',
    nightHex: '#3B82F6',
    nightHover: '#60A5FA',
    nightLight: 'rgba(59, 130, 246, 0.14)',
  },
  {
    key: 'green',
    name: 'Green',
    dayHex: '#10B981',
    dayHover: '#059669',
    dayLight: '#ECFDF5',
    nightHex: '#34D399',
    nightHover: '#6EE7B7',
    nightLight: 'rgba(52, 211, 153, 0.14)',
  },
  {
    key: 'purple',
    name: 'Purple',
    dayHex: '#8B5CF6',
    dayHover: '#7C3AED',
    dayLight: '#F5F3FF',
    nightHex: '#A78BFA',
    nightHover: '#C4B5FD',
    nightLight: 'rgba(167, 139, 250, 0.14)',
  },
  {
    key: 'orange',
    name: 'Orange',
    dayHex: '#F97316',
    dayHover: '#EA580C',
    dayLight: '#FFF7ED',
    nightHex: '#FB923C',
    nightHover: '#FDBA74',
    nightLight: 'rgba(251, 146, 60, 0.14)',
  },
  {
    key: 'teal',
    name: 'Teal',
    dayHex: '#0D9488',
    dayHover: '#0F766E',
    dayLight: '#F0FDFA',
    nightHex: '#2DD4BF',
    nightHover: '#5EEAD4',
    nightLight: 'rgba(45, 212, 191, 0.14)',
  },
  {
    key: 'cyan',
    name: 'Cyan',
    dayHex: '#0891B2',
    dayHover: '#0E7490',
    dayLight: '#ECFEFF',
    nightHex: '#22D3EE',
    nightHover: '#67E8F9',
    nightLight: 'rgba(34, 211, 238, 0.14)',
  },
  {
    key: 'indigo',
    name: 'Indigo',
    dayHex: '#4F46E5',
    dayHover: '#4338CA',
    dayLight: '#EEF2FF',
    nightHex: '#818CF8',
    nightHover: '#A5B4FC',
    nightLight: 'rgba(129, 140, 248, 0.14)',
  },
  {
    key: 'pink',
    name: 'Pink',
    dayHex: '#DB2777',
    dayHover: '#BE185D',
    dayLight: '#FDF2F8',
    nightHex: '#F472B6',
    nightHover: '#F9A8D4',
    nightLight: 'rgba(244, 114, 182, 0.14)',
  },
  {
    key: 'rose',
    name: 'Rose',
    dayHex: '#E11D48',
    dayHover: '#BE123C',
    dayLight: '#FFF1F2',
    nightHex: '#FB7185',
    nightHover: '#FDA4AF',
    nightLight: 'rgba(251, 113, 133, 0.14)',
  },
  {
    key: 'amber',
    name: 'Amber',
    dayHex: '#D97706',
    dayHover: '#B45309',
    dayLight: '#FFFBEB',
    nightHex: '#FBBF24',
    nightHover: '#FCD34D',
    nightLight: 'rgba(251, 191, 36, 0.14)',
  },
  {
    key: 'lime',
    name: 'Lime',
    dayHex: '#65A30D',
    dayHover: '#4D7C0F',
    dayLight: '#F7FEE7',
    nightHex: '#A3E635',
    nightHover: '#BEF264',
    nightLight: 'rgba(163, 230, 53, 0.14)',
  },
  {
    key: 'sky',
    name: 'Sky',
    dayHex: '#0284C7',
    dayHover: '#0369A1',
    dayLight: '#F0F9FF',
    nightHex: '#38BDF8',
    nightHover: '#7DD3FC',
    nightLight: 'rgba(56, 189, 248, 0.14)',
  },
  {
    key: 'fuchsia',
    name: 'Fuchsia',
    dayHex: '#C026D3',
    dayHover: '#A21CAF',
    dayLight: '#FDF4FF',
    nightHex: '#E879F9',
    nightHover: '#F0ABFC',
    nightLight: 'rgba(232, 121, 249, 0.14)',
  },
  {
    key: 'slate',
    name: 'Slate',
    dayHex: '#475569',
    dayHover: '#334155',
    dayLight: '#F8FAFC',
    nightHex: '#94A3B8',
    nightHover: '#CBD5E1',
    nightLight: 'rgba(148, 163, 184, 0.14)',
  },
];

export const ACCENT_SWATCH_MAP: Record<string, AccentPaletteEntry> = Object.fromEntries(
  ACCENT_SWATCHES.map((s) => [s.key, s])
);

export function normalizeHex(hex: string): string | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const expanded = clean
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex) || '#E53935';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/**
 * WCAG 2.1 relative luminance for sRGB hex color.
 */
export function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getLuminance(hexA);
  const l2 = getLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Foreground text color (`#FFFFFF` or `#0B0B0D`) for solid accent buttons (--accent-fg).
 */
export function getContrastFg(bgHex: string): string {
  const lum = getLuminance(bgHex);
  return lum > 0.38 ? '#0B0B0D' : '#FFFFFF';
}

/**
 * Mixes colorA with colorB by ratio (0..1 of colorB).
 */
export function mixHex(hexA: string, hexB: string, ratio: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a.r + (b.r - a.r) * ratio,
    a.g + (b.g - a.g) * ratio,
    a.b + (b.b - a.b) * ratio
  );
}

/**
 * Adjusts an accent color if needed so `--accent-text` satisfies WCAG AA (>= 4.5:1)
 * against the active page background (`#FFFFFF` in Day mode, `#0E0E11` in Night mode).
 */
export function getReadableAccentText(accentHex: string, isDark: boolean): string {
  const surface = isDark ? '#0E0E11' : '#FFFFFF';
  const targetRatio = 4.5;
  const candidate = normalizeHex(accentHex) || '#E53935';

  if (getContrastRatio(candidate, surface) >= targetRatio) {
    return candidate;
  }

  const mixTarget = isDark ? '#FFFFFF' : '#000000';
  for (let step = 1; step <= 20; step++) {
    const adjusted = mixHex(candidate, mixTarget, step * 0.05);
    if (getContrastRatio(adjusted, surface) >= targetRatio) {
      return adjusted;
    }
  }
  return isDark ? '#F8FAFC' : '#111827';
}

export interface ComputedAccentTokens {
  accent: string;
  accentHover: string;
  accentLight: string;
  accentFg: string;
  accentText: string;
  glow1: string;
  glow2: string;
}

export function resolveAccentTokens(
  presetKey: string,
  isDark: boolean,
  customHex?: string
): ComputedAccentTokens {
  if (presetKey === 'custom' && customHex && normalizeHex(customHex)) {
    const norm = normalizeHex(customHex)!;
    const { r, g, b } = hexToRgb(norm);
    const accent = isDark ? mixHex(norm, '#FFFFFF', 0.14) : norm;
    const accentHover = isDark ? mixHex(accent, '#FFFFFF', 0.15) : mixHex(accent, '#000000', 0.16);
    const accentLight = isDark
      ? `rgba(${r}, ${g}, ${b}, 0.16)`
      : mixHex(norm, '#FFFFFF', 0.9);
    const accentFg = getContrastFg(accent);
    const accentText = getReadableAccentText(accent, isDark);
    return {
      accent,
      accentHover,
      accentLight,
      accentFg,
      accentText,
      glow1: accent,
      glow2: mixHex(accent, '#FFFFFF', 0.35),
    };
  }

  if (presetKey === 'black') {
    const accent = isDark ? '#F4F4F5' : '#111111';
    const accentHover = isDark ? '#FFFFFF' : '#27272A';
    const accentLight = isDark ? 'rgba(244, 244, 245, 0.12)' : '#F3F4F6';
    const accentFg = getContrastFg(accent);
    const accentText = getReadableAccentText(accent, isDark);
    return {
      accent,
      accentHover,
      accentLight,
      accentFg,
      accentText,
      glow1: accent,
      glow2: '#71717A',
    };
  }

  const entry = ACCENT_SWATCH_MAP[presetKey] || ACCENT_SWATCH_MAP.red;
  const accent = isDark ? entry.nightHex : entry.dayHex;
  const accentHover = isDark ? entry.nightHover : entry.dayHover;
  const accentLight = isDark ? entry.nightLight : entry.dayLight;
  const accentFg = getContrastFg(accent);
  const accentText = getReadableAccentText(accent, isDark);

  return {
    accent,
    accentHover,
    accentLight,
    accentFg,
    accentText,
    glow1: accent,
    glow2: mixHex(accent, '#FFFFFF', 0.35),
  };
}

export const ACCENT_SWATCH_LIST = ACCENT_SWATCHES;

export const NIGHT_STYLE_THEMES: Record<
  'dark' | 'github' | 'nord' | 'dracula' | 'cyberpunk',
  { label: string; bg: string; bgAlt: string; text: string; textSec: string; border: string; borderSoft: string }
> = {
  dark: {
    label: 'Midnight',
    bg: '#0B0B0D',
    bgAlt: '#141416',
    text: '#F5F5F5',
    textSec: '#A3A3A3',
    border: '#26262A',
    borderSoft: '#1E1E22',
  },
  github: {
    label: 'GitHub',
    bg: '#0D1117',
    bgAlt: '#161B22',
    text: '#C9D1D9',
    textSec: '#8B949E',
    border: '#30363D',
    borderSoft: '#21262D',
  },
  nord: {
    label: 'Nord',
    bg: '#2E3440',
    bgAlt: '#3B4252',
    text: '#ECEFF4',
    textSec: '#D8DEE9',
    border: '#434C5E',
    borderSoft: '#3B4252',
  },
  dracula: {
    label: 'Dracula',
    bg: '#282A36',
    bgAlt: '#303241',
    text: '#F8F8F2',
    textSec: '#B6B9C9',
    border: '#44475A',
    borderSoft: '#383A4E',
  },
  cyberpunk: {
    label: 'Cyber Navy',
    bg: '#050814',
    bgAlt: '#0A1128',
    text: '#E2F1FF',
    textSec: '#7E9BB8',
    border: '#1C2B59',
    borderSoft: '#131F3F',
  },
};
