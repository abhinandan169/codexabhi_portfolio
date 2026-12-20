import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TechStackItem } from '../../types';
import { api, defaultTechStack, defaultCurrentlyLearning } from '../../services/api';
import { withCacheBust } from '../../lib/storage';
import { useTheme } from '../../context/ThemeContext';
import { AnimatedSectionTitle, Tilt3D } from '../common/MotionPrimitives';

interface TechStackProps {
  items?: TechStackItem[];
  currentlyLearning?: string[];
}

export const TechStack: React.FC<TechStackProps> = ({
  items: propItems,
  currentlyLearning: propLearning,
}) => {
  const { theme } = useTheme();
  const isEditorial = theme.designVariant === 'editorial';
  const [fetchedItems, setFetchedItems] = useState<TechStackItem[]>(propItems ?? defaultTechStack);
  const [fetchedLearning, setFetchedLearning] = useState<string[]>(
    propLearning ?? defaultCurrentlyLearning
  );

  useEffect(() => {
    if (propItems !== undefined && propLearning !== undefined) return;
    let active = true;
    void (async () => {
      try {
        const [ts, cl] = await Promise.all([
          propItems !== undefined ? Promise.resolve(propItems) : api.getTechStack(),
          propLearning !== undefined ? Promise.resolve(propLearning) : api.getCurrentlyLearning(),
        ]);
        if (!active) return;
        setFetchedItems(ts);
        setFetchedLearning(cl);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, [propItems, propLearning]);

  const allItems = useMemo(
    () =>
      (propItems ?? fetchedItems)
        .filter((item) => item.status === 'published')
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [propItems, fetchedItems]
  );

  const learningList = propLearning ?? fetchedLearning;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const gridRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => {
    const baseOrder = ['Languages', 'Core CS', 'Database', 'Tools'];
    const present = Array.from(new Set(allItems.map((i) => i.category).filter(Boolean)));
    const ordered = [
      ...baseOrder.filter((c) => present.includes(c)),
      ...present.filter((c) => !baseOrder.includes(c)),
    ];
    return ['All', ...ordered];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return allItems;
    return allItems.filter((item) => item.category === selectedCategory);
  }, [allItems, selectedCategory]);

  // Respect prefers-reduced-motion & fade cards in sequentially on scroll
  useEffect(() => {
    if (isVisible) return;

    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  if (allItems.length === 0) return null;

  const getDotsCount = (item: TechStackItem): number => {
    if (typeof item.levelDots === 'number' && item.levelDots > 0) {
      return Math.min(5, Math.max(1, item.levelDots));
    }
    if (item.level === 'Strong') return 5;
    if (item.level === 'Comfortable') return 4;
    if (item.level === 'Learning') return 2;
    return 0;
  };

  if (isEditorial) {
    return (
      <section
        data-testid="tech-stack-section"
        className="section-y bg-[var(--bg)] border-y border-[var(--border)]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          {/* Editorial Header: STACK ——— DAILY DRIVERS */}
          <div className="mb-8 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--accent-text)]">
                Stack
              </span>
              <span className="inline-block w-10 h-[1px] bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Daily Drivers
              </span>
            </div>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Languages, databases, and tools I reach for when building projects and solving problems.
            </p>
          </div>

          {/* Filter Pills Row */}
          {categories.length > 2 && (
            <div
              role="tablist"
              aria-label="Filter tech stack by category"
              className="flex flex-wrap items-center gap-2 mb-7"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mr-1">
                Filter:
              </span>
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    data-testid={`tech-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                    className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-all duration-200 border ${
                      active
                        ? 'bg-[var(--accent)] border-[var(--accent)] font-semibold'
                        : 'bg-[var(--bg-alt)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                    }`}
                    style={active ? { color: 'var(--accent-fg, #FFFFFF)' } : undefined}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Sharp Rectangular Chips */}
          <div ref={gridRef} className="flex flex-wrap gap-2.5 sm:gap-3">
            {filteredItems.map((tech) => {
              const showImage = Boolean(tech.logoUrl && !failedImages[tech.id]);
              const isGitHubIcon =
                tech.name.toLowerCase().includes('github') ||
                (tech.logoUrl || '').toLowerCase().includes('github');

              return (
                <div
                  key={tech.id}
                  data-testid={`tech-card-${tech.id}`}
                  className="glow-card inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-alt)] hover:border-[var(--accent)] transition-colors"
                >
                  <div className="w-4 h-4 flex items-center justify-center shrink-0 overflow-hidden">
                    {showImage ? (
                      <img
                        src={withCacheBust(tech.logoUrl)}
                        alt={`${tech.name} logo`}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [tech.id]: true }))
                        }
                        className={`w-full h-full object-contain ${isGitHubIcon ? 'dark:invert' : ''}`}
                      />
                    ) : (
                      <span className="font-mono text-[10px] font-bold text-[var(--accent-text)]">
                        {tech.iconCode || tech.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[var(--text)] whitespace-nowrap">
                    {tech.name}
                  </span>
                </div>
              );
            })}
          </div>

          {learningList.length > 0 && (
            <div
              data-testid="currently-learning-strip"
              className="mt-8 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Currently Learning:
              </span>
              {learningList.map((topic, idx) => (
                <span
                  key={`${topic}-${idx}`}
                  className="px-2.5 py-1 rounded-[2px] font-mono text-[11px] bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text-secondary)]"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      data-testid="tech-stack-section"
      className="section-y bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="mb-2">
            <span className="eyebrow-label">Tech stack</span>
          </div>
          <AnimatedSectionTitle className="font-heading text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
            My daily <span className="text-[var(--accent)]">toolkit.</span>
          </AnimatedSectionTitle>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-3">
            Languages and tools I use frequently.
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 2 && (
          <div
            role="tablist"
            aria-label="Filter tech stack by category"
            className="flex flex-wrap items-center justify-center gap-2 mb-10"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  data-testid={`tech-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
                    active
                      ? 'bg-[var(--accent)] border-[var(--accent)] shadow-sm'
                      : 'bg-white dark:bg-[#141416] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                  }`}
                  style={active ? { color: 'var(--accent-fg, #FFFFFF)' } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Cards Grid: 1 col mobile, 2 cols small, 3 cols tablet, 4 cols laptop */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {filteredItems.map((tech, idx) => {
            const showImage = Boolean(tech.logoUrl && !failedImages[tech.id]);
            const isGitHubIcon =
              tech.name.toLowerCase().includes('github') ||
              (tech.logoUrl || '').toLowerCase().includes('github');
            const dotsCount = getDotsCount(tech);

            return (
              <Tilt3D
                key={tech.id}
                maxDeg={6}
                liftPx={4}
                glareOpacity={0.1}
                data-testid={`tech-card-${tech.id}`}
                style={{
                  transitionDelay: isVisible ? `${Math.min(idx * 35, 350)}ms` : '0ms',
                }}
                className={`card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex items-start gap-3.5 group transition-all duration-300 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-light)] text-[var(--accent)] font-mono font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden icon-pop-3d p-2">
                  {showImage ? (
                    <img
                      src={withCacheBust(tech.logoUrl)}
                      alt={`${tech.name} logo`}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [tech.id]: true }))
                      }
                      className={`w-full h-full object-contain ${
                        isGitHubIcon ? 'dark:invert' : ''
                      }`}
                    />
                  ) : (
                    <span>{tech.iconCode || tech.name.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-bold text-sm text-[var(--text)] truncate">
                      {tech.name}
                    </h3>
                    {dotsCount > 0 && (
                      <div
                        className="flex items-center gap-0.5 shrink-0"
                        title={tech.level || `${dotsCount}/5`}
                        aria-label={`Skill level: ${tech.level || `${dotsCount} out of 5`}`}
                      >
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <span
                            key={dot}
                            className={`w-1.5 h-1.5 rounded-full ${
                              dot <= dotsCount
                                ? 'bg-[var(--accent)]'
                                : 'bg-[var(--border)]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <span className="text-[11px] font-mono text-[var(--text-muted)] block truncate mt-0.5">
                    {tech.category}
                    {tech.level ? ` · ${tech.level}` : ''}
                  </span>

                  <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-1">
                    {tech.desc}
                  </p>
                </div>
              </Tilt3D>
            );
          })}
        </div>

        {/* Currently learning strip */}
        {learningList.length > 0 && (
          <div
            data-testid="currently-learning-strip"
            className="mt-10 pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-center gap-3"
          >
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[var(--text-secondary)]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>Currently learning</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {learningList.map((topic, idx) => (
                <span
                  key={`${topic}-${idx}`}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-[#141416] border border-[var(--border)] text-[var(--text)]"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
