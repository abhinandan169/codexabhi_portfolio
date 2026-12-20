import React from 'react';
import { Braces, Database, Server, Cloud, Sparkles, Atom } from 'lucide-react';

interface EditorialOrbitProps {
  name: string;
  caption?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const EditorialOrbit: React.FC<EditorialOrbitProps> = ({ name, caption }) => {
  const initials = getInitials(name || 'Abhinandan Kumar');
  const displayCaption =
    caption || `${(name || 'ABHINANDAN KUMAR').toUpperCase().replace(/\s+/g, '_')} · EST. 2024`;

  return (
    <div
      data-testid="editorial-orbit-visual"
      className="relative flex flex-col items-center justify-center w-full max-w-[380px] sm:max-w-[420px] mx-auto select-none py-4"
      aria-hidden="true"
    >
      {/* Orbit Field */}
      <div className="relative w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
        {/* Soft Ambient Accent Radial Glow */}
        <div
          className="absolute inset-4 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--accent) 26%, transparent) 0%, color-mix(in srgb, var(--accent) 8%, transparent) 42%, transparent 72%)',
          }}
        />

        {/* Center Monogram */}
        <span
          className="relative z-10 font-heading font-extrabold tracking-tighter text-[5.25rem] sm:text-[6.25rem] leading-none"
          style={{
            color: 'color-mix(in srgb, var(--text) 16%, transparent)',
          }}
        >
          {initials}
        </span>

        {/* Inner Ring (CW) */}
        <div
          className="absolute inset-[27%] rounded-full border editorial-orbit-cw"
          style={{ borderColor: 'color-mix(in srgb, var(--accent) 42%, transparent)' }}
        >
          {/* Top-left Blue Code Badge */}
          <div
            className="absolute -top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center shadow-lg border border-white/15 editorial-orbit-counter-cw"
            style={{ backgroundColor: '#2563EB', color: '#FFFFFF' }}
          >
            <Braces size={16} strokeWidth={2.2} />
          </div>

          {/* Bottom-right Accent Sparkle Badge */}
          <div
            className="absolute -bottom-4 right-5 w-9 h-9 rounded-full flex items-center justify-center shadow-lg border border-white/15 editorial-orbit-counter-cw"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg, #FFFFFF)' }}
          >
            <Sparkles size={16} strokeWidth={2.2} />
          </div>
        </div>

        {/* Middle Ring (CCW) */}
        <div
          className="absolute inset-[14%] rounded-full border editorial-orbit-ccw"
          style={{ borderColor: 'color-mix(in srgb, var(--accent) 32%, transparent)' }}
        >
          {/* Right Database Badge */}
          <div
            className="absolute top-[22%] -right-4 w-9 h-9 rounded-full flex items-center justify-center shadow-lg editorial-orbit-counter-ccw"
            style={{
              backgroundColor: 'color-mix(in srgb, #0F3B57 82%, var(--bg))',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#7DD3FC',
            }}
          >
            <Database size={16} strokeWidth={2} />
          </div>

          {/* Bottom-left React/Atom Badge */}
          <div
            className="absolute bottom-[16%] -left-3 w-9 h-9 rounded-full flex items-center justify-center shadow-lg editorial-orbit-counter-ccw"
            style={{
              backgroundColor: 'color-mix(in srgb, #0E293B 85%, var(--bg))',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38BDF8',
            }}
          >
            <Atom size={16} strokeWidth={2} />
          </div>
        </div>

        {/* Outer Ring (Slow CW) */}
        <div
          className="absolute inset-0 rounded-full border editorial-orbit-slow"
          style={{ borderColor: 'color-mix(in srgb, var(--accent) 24%, transparent)' }}
        >
          {/* Upper-right Server Badge */}
          <div
            className="absolute top-[28%] -right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border border-white/15 editorial-orbit-counter-slow"
            style={{ backgroundColor: '#6D28D9', color: '#FFFFFF' }}
          >
            <Server size={17} strokeWidth={2} />
          </div>

          {/* Bottom-left Cloud Badge */}
          <div
            className="absolute bottom-[20%] -left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border border-white/15 editorial-orbit-counter-slow"
            style={{ backgroundColor: '#0284C7', color: '#FFFFFF' }}
          >
            <Cloud size={17} strokeWidth={2} />
          </div>
        </div>
      </div>

      {/* Monospace Caption */}
      <div className="mt-4 inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--text-muted)]">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
        <span>{displayCaption}</span>
      </div>
    </div>
  );
};
