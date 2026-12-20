import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import {
  normalizeHex,
  getContrastRatio,
  resolveAccentTokens,
  ACCENT_SWATCHES,
} from '../lib/colors';

const mockGetTheme = vi.fn();
const mockUpdateTheme = vi.fn();

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabaseUrl: 'https://testproject.supabase.co',
  supabaseAnonKey: 'test-anon-key',
  assertSupabaseConfigured: vi.fn(),
  supabase: {},
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    api: {
      ...actual.api,
      getTheme: (...args: unknown[]) => mockGetTheme(...args),
      updateTheme: (...args: unknown[]) => mockUpdateTheme(...args),
    },
  };
});

import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { defaultTheme } from '../services/api';

const ThemeConsumer: React.FC = () => {
  const { visitorMode, visitorAccent, resolvedIsDark, setVisitorMode, setVisitorAccent } = useTheme();
  return (
    <div>
      <span data-testid="mode">{visitorMode}</span>
      <span data-testid="accent">{visitorAccent}</span>
      <span data-testid="dark">{String(resolvedIsDark)}</span>
      <button onClick={() => setVisitorMode('night')}>Go Night</button>
      <button onClick={() => setVisitorAccent('blue')}>Go Blue</button>
    </div>
  );
};

describe('color & accent utilities', () => {
  it('normalizes 3-digit and 6-digit hex strings and rejects invalid ones', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex(' #2563eb ')).toBe('#2563EB');
    expect(normalizeHex('not-a-hex')).toBeNull();
  });

  it('computes accessible text colors for all 15 built-in swatches in day and night modes', () => {
    expect(ACCENT_SWATCHES).toHaveLength(15);
    for (const swatch of ACCENT_SWATCHES) {
      const dayTokens = resolveAccentTokens(swatch.key, false);
      expect(getContrastRatio(dayTokens.accentText, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

      const nightTokens = resolveAccentTokens(swatch.key, true);
      expect(getContrastRatio(nightTokens.accentText, '#0E0E11')).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('resolves custom hex accent tokens and fallback glow color', () => {
    const custom = resolveAccentTokens('custom', false, '#14b8a6');
    expect(custom.accent).toBe('#14B8A6');
    expect(custom.glow2).toMatch(/^#[0-9A-F]{6}$/);
  });
});

describe('ThemeProvider precedence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-card-border');
  });

  it('loads admin default theme and applies visitor override when customization is allowed', async () => {
    mockGetTheme.mockResolvedValue({
      ...defaultTheme,
      defaultMode: 'day',
      defaultAccent: 'red',
      cardBorderEffect: 'prism',
      allowVisitorCustomization: true,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.dataset.cardBorder).toBe('prism');
    });

    expect(screen.getByTestId('mode')).toHaveTextContent('day');
    expect(screen.getByTestId('accent')).toHaveTextContent('red');

    await act(async () => {
      screen.getByText('Go Night').click();
      screen.getByText('Go Blue').click();
    });

    expect(screen.getByTestId('mode')).toHaveTextContent('night');
    expect(screen.getByTestId('accent')).toHaveTextContent('blue');
    expect(screen.getByTestId('dark')).toHaveTextContent('true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('ignores saved visitor overrides when allowVisitorCustomization is false', async () => {
    localStorage.setItem(
      'visitor_theme_settings',
      JSON.stringify({ mode: 'night', accent: 'purple', nightStyle: 'dracula' })
    );
    mockGetTheme.mockResolvedValue({
      ...defaultTheme,
      defaultMode: 'day',
      defaultAccent: 'teal',
      allowVisitorCustomization: false,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('accent')).toHaveTextContent('teal');
    });
    expect(screen.getByTestId('mode')).toHaveTextContent('day');
    expect(screen.getByTestId('dark')).toHaveTextContent('false');
  });

  it('applies Editorial Studio surface and font variables when designVariant is editorial', async () => {
    mockGetTheme.mockResolvedValue({
      ...defaultTheme,
      designVariant: 'editorial',
      defaultMode: 'day',
      fontFamily: 'Space Grotesk',
      allowVisitorCustomization: false,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.dataset.design).toBe('editorial');
    });
    expect(document.documentElement.style.getPropertyValue('--bg')).toBe('#FAF6F0');
    expect(document.documentElement.style.getPropertyValue('--font-heading')).toContain('Space Grotesk');
    expect(document.documentElement.style.getPropertyValue('--font-body')).toContain('Space Grotesk');
    expect(document.documentElement.style.getPropertyValue('--font-sans')).toContain('Space Grotesk');
    expect(document.documentElement.style.getPropertyValue('--font-mono')).toContain('IBM Plex Mono');
  });

  it('unifies mono font with site font when monoFontFamily is Same as site', async () => {
    mockGetTheme.mockResolvedValue({
      ...defaultTheme,
      fontFamily: 'Poppins',
      monoFontFamily: 'Same as site',
      allowVisitorCustomization: false,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--font-mono')).toContain('Poppins');
    });
    expect(document.documentElement.style.getPropertyValue('--font-body')).toContain('Poppins');
  });
});
