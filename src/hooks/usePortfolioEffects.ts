import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);

  return matches;
}

export interface PortfolioMotionPrefs {
  prefersReducedMotion: boolean;
  isWeakHardware: boolean;
  isDesktopPointer: boolean;
  isLargeScreen: boolean;
  canAnimate: boolean;
  canUseTiltAndMagnetic: boolean;
  canUseHero3D: boolean;
  tiltMaxDeg: number;
  magneticMaxPx: number;
  parallaxScale: number;
  effectStrength: 'low' | 'medium' | 'high';
}

export function useDeviceMotionPrefs(): PortfolioMotionPrefs {
  const { theme } = useTheme();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktopPointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const isLargeScreen = useMediaQuery('(min-width: 1024px)');

  const isWeakHardware =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 2;

  const animationsOn = theme.animationsEnabled !== false;
  const effects3dOn = theme.effects3dEnabled !== false;
  const hero3dOn = theme.hero3dEnabled !== false;
  const strength = theme.effectStrength || 'medium';

  const canAnimate = animationsOn && !prefersReducedMotion;
  const canUseTiltAndMagnetic = canAnimate && effects3dOn && isDesktopPointer && !isWeakHardware;
  const canUseHero3D = canAnimate && effects3dOn && hero3dOn && isLargeScreen && !isWeakHardware;

  const tiltMaxDeg = strength === 'high' ? 8 : strength === 'low' ? 4 : 6;
  const magneticMaxPx = strength === 'high' ? 12 : strength === 'low' ? 6 : 9;
  const parallaxScale = !canAnimate || isWeakHardware ? 0 : strength === 'high' ? 1.25 : strength === 'low' ? 0.5 : 0.9;

  return {
    prefersReducedMotion,
    isWeakHardware,
    isDesktopPointer,
    isLargeScreen,
    canAnimate,
    canUseTiltAndMagnetic,
    canUseHero3D,
    tiltMaxDeg,
    magneticMaxPx,
    parallaxScale,
    effectStrength: strength,
  };
}

/**
 * Delegated mouse spotlight tracker for all `.glow-card` elements.
 * Updates CSS custom properties `--mx` and `--my` at 60fps via rAF.
 */
export function useGlowCardSpotlight(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let rafId = 0;
    let pendingEvent: PointerEvent | null = null;

    const flush = () => {
      rafId = 0;
      const e = pendingEvent;
      pendingEvent = null;
      if (!e || !(e.target instanceof Element)) return;

      const card = e.target.closest('.glow-card') as HTMLElement | null;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = Math.round(e.clientX - rect.left);
      const y = Math.round(e.clientY - rect.top);
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      pendingEvent = e;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);
}
