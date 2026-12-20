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
  | 'crimson'
  | 'coral'
  | 'gold'
  | 'yellow'
  | 'emerald'
  | 'forest'
  | 'mint'
  | 'olive'
  | 'aqua'
  | 'cobalt'
  | 'navy'
  | 'violet'
  | 'plum'
  | 'magenta'
  | 'bronze'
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
  {
    key: 'crimson',
    name: 'Crimson',
    dayHex: '#B91C1C',
    dayHover: '#991B1B',
    dayLight: '#FEF2F2',
    nightHex: '#F87171',
    nightHover: '#FCA5A5',
    nightLight: 'rgba(248, 113, 113, 0.14)',
  },
  {
    key: 'coral',
    name: 'Coral',
    dayHex: '#E04F33',
    dayHover: '#C23E25',
    dayLight: '#FFF1EE',
    nightHex: '#FF7E66',
    nightHover: '#FFA08E',
    nightLight: 'rgba(255, 126, 102, 0.14)',
  },
  {
    key: 'gold',
    name: 'Gold',
    dayHex: '#B47B00',
    dayHover: '#8F6100',
    dayLight: '#FFF9E6',
    nightHex: '#F5C451',
    nightHover: '#F8D47C',
    nightLight: 'rgba(245, 196, 81, 0.14)',
  },
  {
    key: 'yellow',
    name: 'Yellow',
    dayHex: '#A16207',
    dayHover: '#854D0E',
    dayLight: '#FEFCE8',
    nightHex: '#FACC15',
    nightHover: '#FDE047',
    nightLight: 'rgba(250, 204, 21, 0.14)',
  },
  {
    key: 'emerald',
    name: 'Emerald',
    dayHex: '#047857',
    dayHover: '#065F46',
    dayLight: '#ECFDF5',
    nightHex: '#10B981',
    nightHover: '#34D399',
    nightLight: 'rgba(16, 185, 129, 0.14)',
  },
  {
    key: 'forest',
    name: 'Forest',
    dayHex: '#166534',
    dayHover: '#14532D',
    dayLight: '#F0FDF4',
    nightHex: '#4ADE80',
    nightHover: '#86EFAC',
    nightLight: 'rgba(74, 222, 128, 0.14)',
  },
  {
    key: 'mint',
    name: 'Mint',
    dayHex: '#0D8A6F',
    dayHover: '#0B6E59',
    dayLight: '#E8FBF6',
    nightHex: '#5EEAD4',
    nightHover: '#99F6E4',
    nightLight: 'rgba(94, 234, 212, 0.14)',
  },
  {
    key: 'olive',
    name: 'Olive',
    dayHex: '#5A6E24',
    dayHover: '#47571B',
    dayLight: '#F5F7EC',
    nightHex: '#B4C662',
    nightHover: '#C8D684',
    nightLight: 'rgba(180, 198, 98, 0.14)',
  },
  {
    key: 'aqua',
    name: 'Aqua',
    dayHex: '#0E7C86',
    dayHover: '#0A626A',
    dayLight: '#E8FAFC',
    nightHex: '#26E0D6',
    nightHover: '#67ECE5',
    nightLight: 'rgba(38, 224, 214, 0.14)',
  },
  {
    key: 'cobalt',
    name: 'Cobalt',
    dayHex: '#1D4ED8',
    dayHover: '#1E40AF',
    dayLight: '#EFF6FF',
    nightHex: '#5B8CFF',
    nightHover: '#85A9FF',
    nightLight: 'rgba(91, 140, 255, 0.14)',
  },
  {
    key: 'navy',
    name: 'Navy',
    dayHex: '#1E3A8A',
    dayHover: '#172554',
    dayLight: '#EEF2FF',
    nightHex: '#7AA2F7',
    nightHover: '#9EB9FA',
    nightLight: 'rgba(122, 162, 247, 0.14)',
  },
  {
    key: 'violet',
    name: 'Violet',
    dayHex: '#7C3AED',
    dayHover: '#6D28D9',
    dayLight: '#F5F3FF',
    nightHex: '#C084FC',
    nightHover: '#D8B4FE',
    nightLight: 'rgba(192, 132, 252, 0.14)',
  },
  {
    key: 'plum',
    name: 'Plum',
    dayHex: '#86198F',
    dayHover: '#701A75',
    dayLight: '#FAE8FF',
    nightHex: '#D972E5',
    nightHover: '#E699EF',
    nightLight: 'rgba(217, 114, 229, 0.14)',
  },
  {
    key: 'magenta',
    name: 'Magenta',
    dayHex: '#BE185D',
    dayHover: '#9D174D',
    dayLight: '#FCE7F3',
    nightHex: '#FF4F9A',
    nightHover: '#FF7CB4',
    nightLight: 'rgba(255, 79, 154, 0.14)',
  },
  {
    key: 'bronze',
    name: 'Bronze',
    dayHex: '#9A4A1C',
    dayHover: '#7C3A14',
    dayLight: '#FDF3EC',
    nightHex: '#E3976B',
    nightHover: '#ECAF8C',
    nightLight: 'rgba(227, 151, 107, 0.14)',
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
