import React, { useEffect, useRef, useState } from 'react';
import { useDeviceMotionPrefs, useGlowCardSpotlight } from '../../hooks/usePortfolioEffects';

/**
 * Mounts global delegated `.glow-card` pointer spotlight tracking once at app root.
 */
export const GlobalEffectsController: React.FC = () => {
  useGlowCardSpotlight();
  return null;
};

interface Tilt3DProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxDeg?: number;
  disabled?: boolean;
  liftPx?: number;
  glareOpacity?: number;
}

/**
 * Subtle desktop-only 3D perspective tilt + moving glare highlight with smooth spring return.
 * Automatically disables when 3D effects are turned off, reduced-motion is set, or hardwareConcurrency <= 4.
 */
export const Tilt3D: React.FC<Tilt3DProps> = ({
  children,
  className = '',
  maxDeg,
  disabled = false,
  liftPx = 4,
  glareOpacity = 0.14,
  style,
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const { canUseTiltAndMagnetic, tiltMaxDeg } = useDeviceMotionPrefs();
  const active = canUseTiltAndMagnetic && !disabled;
  const effectiveMax = maxDeg ?? tiltMaxDeg;

  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (!active || !cardRef.current) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

      const rotateY = (px - 0.5) * 2 * effectiveMax;
      const rotateX = (0.5 - py) * 2 * effectiveMax;

      el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, border-color 300ms ease';
      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -${liftPx}px, 0)`;

      if (glareRef.current) {
        glareRef.current.style.opacity = '1';
        glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 255, 255, ${glareOpacity}), transparent 58%)`;
      }
    });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const el = cardRef.current;
    if (el && active) {
      el.style.transition = 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, border-color 300ms ease';
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0px, 0)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  useEffect(() => {
    if (!active && cardRef.current) {
      cardRef.current.style.transform = '';
      cardRef.current.style.transition = '';
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: active ? 'preserve-3d' : undefined,
        ...style,
      }}
      className={className}
      {...rest}
    >
      {children}
      {active && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] z-[4] opacity-0 transition-opacity duration-300"
        />
      )}
    </div>
  );
};

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  radiusPx?: number;
  disabled?: boolean;
}

/**
 * Magnetic cursor pull within 60px using spring physics. Desktop only.
 */
export const Magnetic: React.FC<MagneticProps> = ({
  children,
  className = 'inline-flex',
  radiusPx = 60,
  disabled = false,
}) => {
  const { canUseTiltAndMagnetic, magneticMaxPx } = useDeviceMotionPrefs();
  const active = canUseTiltAndMagnetic && !disabled;
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    if (!active) {
      el.style.transform = '';
      return;
    }

    let currentX = 0;
    let currentY = 0;
    let velX = 0;
    let velY = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId = 0;

    const stiffness = 0.16;
    const damping = 0.72;

    const tick = () => {
      const fx = (targetX - currentX) * stiffness;
      const fy = (targetY - currentY) * stiffness;
      velX = (velX + fx) * damping;
      velY = (velY + fy) * damping;
      currentX += velX;
      currentY += velY;

      el.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      const settled =
        Math.abs(targetX - currentX) < 0.05 &&
        Math.abs(targetY - currentY) < 0.05 &&
        Math.abs(velX) < 0.05 &&
        Math.abs(velY) < 0.05;

      if (settled) {
        currentX = targetX;
        currentY = targetY;
        el.style.transform =
          targetX === 0 && targetY === 0
            ? ''
            : `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nearX =
        e.clientX >= rect.left - radiusPx && e.clientX <= rect.right + radiusPx;
      const nearY =
        e.clientY >= rect.top - radiusPx && e.clientY <= rect.bottom + radiusPx;

      if (nearX && nearY) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const maxDistX = rect.width / 2 + radiusPx;
        const maxDistY = rect.height / 2 + radiusPx;
        targetX = Math.max(-1, Math.min(1, dx / maxDistX)) * magneticMaxPx;
        targetY = Math.max(-1, Math.min(1, dy / maxDistY)) * magneticMaxPx;
        startLoop();
      } else if (targetX !== 0 || targetY !== 0) {
        targetX = 0;
        targetY = 0;
        startLoop();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
      el.style.transform = '';
    };
  }, [active, magneticMaxPx, radiusPx]);

  return (
    <div ref={wrapRef} className={className}>
      {children}
    </div>
  );
};

interface AnimatedSectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

function mapAnimatedNodes(
  node: React.ReactNode,
  visible: boolean,
  startIdx = 0
): { rendered: React.ReactNode; nextIdx: number } {
  let idx = startIdx;
  const rendered = React.Children.map(node, (child, childIdx) => {
    if (typeof child === 'string') {
      const parts = child.split(/(\s+)/);
      return parts.map((part, pIdx) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) {
          return <React.Fragment key={`ws-${childIdx}-${pIdx}`}>{part}</React.Fragment>;
        }
        const delayMs = Math.min(idx * 45, 500);
        idx += 1;
        return (
          <span
            key={`w-${childIdx}-${pIdx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
          >
            <span
              className="inline-block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 32%, 0)',
                transitionDelay: visible ? `${delayMs}ms` : '0ms',
              }}
            >
              {part}
            </span>
          </span>
        );
      });
    }

    if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      const nested = mapAnimatedNodes(child.props.children, visible, idx);
      idx = nested.nextIdx;
      return React.cloneElement(child, {
        key: child.key ?? `el-${childIdx}`,
        children: nested.rendered,
      });
    }

    return child;
  });

  return { rendered, nextIdx: idx };
}

/**
 * Slides up and fades in section titles word by word when entering the viewport.
 * Preserves inline span styling (such as accent highlights) with zero layout shift.
 */
export const AnimatedSectionTitle: React.FC<AnimatedSectionTitleProps> = ({
  children,
  className = '',
}) => {
  const { canAnimate } = useDeviceMotionPrefs();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(() => !canAnimate);

  useEffect(() => {
    if (!canAnimate) return;

    const el = headingRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canAnimate]);

  if (!canAnimate) {
    return (
      <h2 ref={headingRef} className={className}>
        {children}
      </h2>
    );
  }

  return (
    <h2 ref={headingRef} className={className}>
      {mapAnimatedNodes(children, visible).rendered}
    </h2>
  );
};
