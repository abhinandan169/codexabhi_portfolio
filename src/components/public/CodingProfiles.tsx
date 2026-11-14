import React, { useEffect, useState } from 'react';
import { Terminal, Code2, ExternalLink, Award, Trophy, Globe, Cpu } from 'lucide-react';
import { CodingProfile } from '../../types';
import { api, defaultCodingProfiles } from '../../services/api';
import { AnimatedSectionTitle, Tilt3D } from '../common/MotionPrimitives';

interface CodingProfilesProps {
  profiles?: CodingProfile[];
}

export const CodingProfiles: React.FC<CodingProfilesProps> = ({ profiles: propProfiles }) => {
  const [fetched, setFetched] = useState<CodingProfile[]>(propProfiles ?? defaultCodingProfiles);

  useEffect(() => {
    if (propProfiles !== undefined) return;
    let active = true;
    void (async () => {
      try {
        const res = await api.getCodingProfiles();
        if (active) setFetched(res);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, [propProfiles]);

  const list = (propProfiles ?? fetched)
    .filter((p) => p.status === 'published')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (list.length === 0) return null;

  const renderIcon = (iconName: CodingProfile['iconName']) => {
    switch (iconName) {
      case 'Terminal':
        return <Terminal size={24} />;
      case 'Award':
        return <Award size={24} />;
      case 'Trophy':
        return <Trophy size={24} />;
      case 'Globe':
        return <Globe size={24} />;
      case 'Cpu':
        return <Cpu size={24} />;
      case 'Code2':
      default:
        return <Code2 size={24} />;
    }
  };

  return (
    <section data-testid="coding-profiles-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <div className="mb-2">
            <span className="eyebrow-label">Coding Profiles</span>
          </div>
          <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
            Where I practice <span className="text-[var(--accent)]">every day.</span>
          </AnimatedSectionTitle>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mt-3 leading-relaxed">
            Solving coding problems regularly helps me write cleaner and faster code.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {list.map((p) => {
            const hasStatBox = Boolean(p.rating?.trim() || p.metricLabel?.trim());
            const brand = p.brandColor?.trim() || 'var(--accent)';

            return (
              <Tilt3D key={p.id} maxDeg={7} liftPx={4} className="h-full rounded-2xl">
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`profile-card-${p.platform.toLowerCase().replace(/\s+/g, '-')}`}
                  className="relative h-full card-soft glow-card bg-white dark:bg-[#141416] border border-[var(--border)] block group transition-all duration-300"
                >
                  <div className="relative overflow-hidden rounded-[inherit] p-6 flex flex-col justify-between h-full">
                    {/* Soft decorative circle in top-right corner in platform brand color */}
                    <div
                      className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-10 group-hover:opacity-30 transition-opacity duration-300"
                      style={{ backgroundColor: brand }}
                      aria-hidden="true"
                    />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center icon-pop-3d shrink-0"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${brand} 14%, transparent)`,
                            color: brand,
                          }}
                        >
                          {renderIcon(p.iconName)}
                        </div>

                        {p.badge && p.badge.trim() !== '' && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text)]">
                            {p.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-0.5">
                        {p.platform}
                      </h3>
                      <p className="text-xs font-mono text-[var(--text-muted)] mb-4">@{p.handle}</p>

                      {hasStatBox && (
                        <div className="py-3 px-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--border-soft)] mb-3">
                          {p.metricLabel && (
                            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                              {p.metricLabel}
                            </span>
                          )}
                          {p.rating && (
                            <span className="text-2xl font-extrabold font-mono text-[var(--accent)] tracking-tight">
                              {p.rating}
                            </span>
                          )}
                        </div>
                      )}

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{p.detail}</p>
                    </div>

                    <div className="relative z-10 pt-4 border-t border-[var(--border-soft)] mt-5 flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
                      <span>View Profile</span>
                      <ExternalLink
                        size={14}
                        className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                      />
                    </div>
                  </div>
                </a>
              </Tilt3D>
            );
          })}
        </div>
      </div>
    </section>
  );
};
