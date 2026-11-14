import React, { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export const CustomCursor: React.FC = () => {
  const { theme } = useTheme();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);

  useEffect(() => {
    if (theme.cursorStyle === 'default') return;

    const onMouseMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest('a, button, input, textarea, select, [role="button"]');
        setIsPointer(!!interactive);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [theme.cursorStyle]);

  if (theme.cursorStyle === 'default') return null;

  if (theme.cursorStyle === 'glow') {
    return (
      <div
        className="pointer-events-none fixed z-50 rounded-full transition-transform duration-75 ease-out"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: isPointer ? '60px' : '36px',
          height: isPointer ? '60px' : '36px',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
          opacity: 0.35,
          mixBlendMode: 'screen',
        }}
      />
    );
  }

  // Dot style
  return (
    <>
      <div
        className="pointer-events-none fixed z-50 rounded-full bg-[var(--accent)]"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: '8px',
          height: '8px',
          transform: 'translate(-50%, -50%)',
          transition: 'width 0.15s, height 0.15s',
        }}
      />
      <div
        className="pointer-events-none fixed z-50 rounded-full border border-[var(--accent)] transition-all duration-150 ease-out"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: isPointer ? '38px' : '26px',
          height: isPointer ? '38px' : '26px',
          transform: 'translate(-50%, -50%)',
          opacity: 0.5,
        }}
      />
    </>
  );
};
