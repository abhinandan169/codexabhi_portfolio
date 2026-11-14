import React, { useState, useEffect, useRef } from 'react';
import { Profile, AboutData } from '../../types';
import { api, defaultAbout } from '../../services/api';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';
import {
  Code2,
  Zap,
  Sparkles,
  User,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  Terminal,
  Shield,
  Heart,
} from 'lucide-react';

interface AboutProps {
  profile: Profile;
  aboutData?: AboutData;
}

export const About: React.FC<AboutProps> = ({ profile, aboutData: propAboutData }) => {
  const [fetchedAbout, setFetchedAbout] = useState<AboutData>(propAboutData || defaultAbout);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (propAboutData) return;
    let active = true;
    void (async () => {
      try {
        const data = await api.getAbout();
        if (active) setFetchedAbout(data);
      } catch {
        // fallback to defaultAbout
      }
    })();
    return () => {
      active = false;
    };
  }, [propAboutData]);

  const aboutData = propAboutData || fetchedAbout;

  const images = aboutData.images?.length
    ? aboutData.images
    : profile.photo
    ? [{ id: 'default', url: profile.photo, alt: profile.name, order: 0 }]
    : [];

  const isSlider = aboutData.displayMode === 'slider' && images.length > 1;

  // Auto-slide every 4 seconds, pause on hover
  useEffect(() => {
    if (!isSlider || isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isSlider, isPaused, images.length]);

  if (aboutData.status === 'draft') {
    return null;
  }

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % images.length);
  };

  // Keyboard navigation for image slider
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      handleNext();
    }
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
  };

  const renderIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'zap':
        return <Zap size={20} className="text-[var(--accent)]" />;
      case 'sparkles':
        return <Sparkles size={20} className="text-[var(--accent)]" />;
      case 'cpu':
        return <Cpu size={20} className="text-[var(--accent)]" />;
      case 'layers':
        return <Layers size={20} className="text-[var(--accent)]" />;
      case 'terminal':
        return <Terminal size={20} className="text-[var(--accent)]" />;
      case 'shield':
        return <Shield size={20} className="text-[var(--accent)]" />;
      case 'heart':
        return <Heart size={20} className="text-[var(--accent)]" />;
      case 'code2':
      case 'code':
      default:
        return <Code2 size={20} className="text-[var(--accent)]" />;
    }
  };

  return (
    <section
      id="about"
      data-testid="about-section"
      className="section-y relative bg-[#FAFAFA] dark:bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Image Card / Slider (5 cols on lg) */}
          <div className="lg:col-span-5 relative">
            {/* Soft blurred accent-colored glow behind the card */}
            <div
              className="absolute -inset-3 sm:-inset-4 rounded-3xl bg-[var(--accent)] opacity-15 dark:opacity-20 blur-2xl pointer-events-none"
              aria-hidden="true"
            />

            <div
              className="relative card-soft rounded-3xl border border-[var(--border)] overflow-hidden bg-white dark:bg-[#141416] shadow-xl group aspect-[4/3] lg:aspect-[4/5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              tabIndex={isSlider ? 0 : undefined}
              onKeyDown={isSlider ? handleKeyDown : undefined}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={isSlider ? handleTouchStart : undefined}
              onTouchEnd={isSlider ? handleTouchEnd : undefined}
            >
              {images.length > 0 ? (
                <>
                  {/* Image Display */}
                  <div className="relative w-full h-full">
                    {images.map((img, idx) => (
                      <div
                        key={img.id || idx}
                        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                          idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      >
                        <img
                          src={withCacheBust(img.url)}
                          alt={img.alt || profile.name}
                          className="w-full h-full object-cover object-center"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Slider Controls (if multiple images) */}
                  {isSlider && (
                    <>
                      {/* Prev / Next Arrows */}
                      <button
                        onClick={handlePrev}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <button
                        onClick={handleNext}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <ChevronRight size={18} />
                      </button>

                      {/* Dots indicator */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 p-1 rounded-full bg-black/30 backdrop-blur-md">
                        {images.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            aria-label={`Go to image ${idx + 1}`}
                            className={`h-2 rounded-full transition-all duration-300 ${
                              idx === currentSlide ? 'w-5 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                /* Fallback card with Code2 logo */
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 bg-[var(--bg-alt)] text-[var(--text-muted)]">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shadow-md">
                    <Code2 size={32} className="stroke-[2.2]" />
                  </div>
                  <span className="text-xs font-mono font-semibold">No image uploaded</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Bio, 3 Highlights, and Full-Width CTA (7 cols on lg) */}
          <div className="lg:col-span-7">
            <div className="mb-2">
              <span className="eyebrow-label">About me</span>
            </div>

            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] mb-6 tracking-tight text-balance">
              A little bit <span className="text-[var(--accent)]">about me.</span>
            </AnimatedSectionTitle>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.8] mb-8">
              {aboutData.bio || profile.bio}
            </p>

            {/* 3 Highlight Cards in a 1/3-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {aboutData.cards.map((card) => (
                <div
                  key={card.id}
                  className="card-soft glow-card p-4 rounded-2xl bg-white dark:bg-[#141416] border border-[var(--border)]"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--accent-light)] flex items-center justify-center shrink-0">
                      {renderIcon(card.icon)}
                    </div>
                    <h4 className="font-heading font-bold text-sm text-[var(--text)]">{card.title}</h4>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>

            {/* Full-width CTA card (NO buttons) */}
            <div className="rounded-2xl bg-white dark:bg-[#141416] border border-[var(--border)] p-5 flex items-center gap-4 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow-sm">
                <User size={22} className="stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <h4 className="font-heading font-bold text-base text-[var(--text)]">
                  {aboutData.ctaTitle || "Let's build something great together."}
                </h4>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {aboutData.ctaText || 'Currently available for full-time roles, freelance, and collaborations.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
