import React, { Suspense, useEffect, useRef } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { Briefcase, ArrowRight, Download, Share2, Code2 } from 'lucide-react';
import { Profile } from '../../types';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { withCacheBust } from '../../lib/storage';
import { useDeviceMotionPrefs } from '../../hooks/usePortfolioEffects';
import { Magnetic, Tilt3D } from '../common/MotionPrimitives';
import { CodingShowcaseCard } from './CodingShowcaseCard';

const Hero3DScene = React.lazy(() => import('./Hero3DScene'));

interface HeroProps {
  profile: Profile;
}

export const Hero: React.FC<HeroProps> = ({ profile }) => {
  const { canUseHero3D, effectStrength, parallaxScale } = useDeviceMotionPrefs();
  const topGlowRef = useRef<HTMLDivElement>(null);
  const bottomGlowRef = useRef<HTMLDivElement>(null);
  const photoBackdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (parallaxScale <= 0 || typeof window === 'undefined') {
      if (topGlowRef.current) topGlowRef.current.style.transform = '';
      if (bottomGlowRef.current) bottomGlowRef.current.style.transform = '';
      if (photoBackdropRef.current) photoBackdropRef.current.style.transform = '';
      return;
    }

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const y = window.scrollY;
      if (y > 1200) return;
      if (topGlowRef.current) {
        topGlowRef.current.style.transform = `translate3d(0, ${(y * 0.14 * parallaxScale).toFixed(1)}px, 0)`;
      }
      if (bottomGlowRef.current) {
        bottomGlowRef.current.style.transform = `translate3d(0, ${(-y * 0.1 * parallaxScale).toFixed(1)}px, 0)`;
      }
      if (photoBackdropRef.current) {
        photoBackdropRef.current.style.transform = `translate3d(0, ${(y * 0.06 * parallaxScale).toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [parallaxScale]);

  const typingSequence = React.useMemo(() => {
    const list = profile.typing_texts.length
      ? profile.typing_texts
      : ['Software Engineer', 'Python Developer', 'Problem Solver'];
    const seq: (string | number)[] = [];
    list.forEach((text) => {
      seq.push(text);
      seq.push(2000);
    });
    return seq;
  }, [profile.typing_texts]);

  const hasResume = Boolean(
    profile.resume_url && profile.resume_url.trim() !== '' && profile.resume_url.trim() !== '#resume'
  );

  const handleDownloadResume = () => {
    if (!hasResume) {
      toast.info('Resume Coming Soon');
      return;
    }

    void api.trackEvent('resume', 'Download from Hero');
    toast.success('Downloading resume...');
    const link = document.createElement('a');
    link.href = withCacheBust(profile.resume_url);
    link.download = `${(profile.name || 'Resume').replace(/[^a-zA-Z0-9_-]+/g, '_')}_Resume.pdf`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareResume = async () => {
    const shareData = {
      title: `${profile.name} — Portfolio & Resume`,
      text: `Take a look at ${profile.name}'s portfolio and resume.`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Link shared!');
        return;
      } catch {
        // user cancelled or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Portfolio link copied!');
    } catch {
      toast.success('Portfolio link copied!');
    }
  };

  return (
    <section
      id="home"
      data-testid="hero-section"
      className="relative pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-hidden"
    >
      {/* Decorative blurred glow circles with gentle scroll parallax */}
      <div
        ref={topGlowRef}
        className="pointer-events-none absolute -top-12 -right-12 w-96 h-96 rounded-full bg-[var(--accent)] opacity-10 dark:opacity-15 blur-3xl animate-pulse-glow will-change-transform"
        aria-hidden="true"
      />
      <div
        ref={bottomGlowRef}
        className="pointer-events-none absolute -bottom-16 -left-16 w-96 h-96 rounded-full bg-[var(--accent-glow-1)] opacity-10 dark:opacity-15 blur-3xl animate-pulse-glow will-change-transform"
        aria-hidden="true"
      />

      {/* Ambient 3D floating coding tokens */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute inset-0 overflow-hidden z-0"
      >
        <span
          className="animate-code-float-3d absolute top-24 left-[6%] font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 text-[var(--accent-text)] opacity-55 shadow-sm"
          style={{ animationDelay: '0s' }}
        >
          &lt;/&gt;
        </span>
        <span
          className="animate-code-float-3d absolute bottom-20 left-[44%] font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 text-[var(--text-muted)] opacity-55 shadow-sm"
          style={{ animationDelay: '1.8s' }}
        >
          def solve()
        </span>
        <span
          className="animate-code-float-3d absolute top-28 right-[4%] font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 text-[var(--text-muted)] opacity-55 shadow-sm"
          style={{ animationDelay: '3.2s' }}
        >
          O(log n)
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center lg:items-start">
          {/* Left Column (Desktop 7 cols, Mobile order-2) */}
          <div className="lg:col-span-7 order-2 lg:order-1 flex flex-col items-start">
            {/* Eyebrow */}
            <div className="mb-3">
              <span className="eyebrow-label" data-testid="hero-eyebrow">
                Welcome to my portfolio
              </span>
            </div>

            {/* H1 Heading */}
            <h1
              data-testid="hero-heading"
              className="font-heading text-[clamp(2.5rem,5.5vw,4.5rem)] font-extrabold leading-[1.05] tracking-tight text-[var(--text)] mb-4 text-balance"
            >
              Hi, I'm <span className="hero-gradient-text">{profile.name}</span>
            </h1>

            {/* Typing Line */}
            <div className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[var(--text)] mb-5 flex items-center gap-2">
              <span>I'm a</span>
              <span className="text-[var(--accent)]">
                <TypeAnimation
                  sequence={typingSequence}
                  wrapper="span"
                  speed={50}
                  repeat={Infinity}
                  cursor={true}
                />
              </span>
            </div>

            {/* Intro Paragraph */}
            <p
              data-testid="hero-intro"
              className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.75] max-w-2xl mb-7"
            >
              {profile.intro}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 mb-9">
              <Magnetic>
                <a
                  href="#contact"
                  data-testid="hero-btn-hire"
                  className="btn-primary"
                >
                  <Briefcase size={18} />
                  <span>Hire Me</span>
                </a>
              </Magnetic>

              <a
                href="#projects"
                data-testid="hero-btn-projects"
                className="btn-secondary"
              >
                <span>View Projects</span>
                <ArrowRight size={18} />
              </a>

              <button
                type="button"
                onClick={handleDownloadResume}
                data-testid="hero-btn-download-resume"
                className="btn-secondary"
              >
                <Download size={18} />
                <span>Download Resume</span>
              </button>

              <button
                type="button"
                onClick={handleShareResume}
                data-testid="hero-btn-share-resume"
                className="btn-secondary"
                aria-label="Share resume link"
              >
                <Share2 size={18} />
                <span>Share Resume</span>
              </button>
            </div>

            {/* Stats Row */}
            <div
              data-testid="hero-stats-row"
              className="w-full pt-6 border-t border-[var(--border)] flex flex-wrap items-center gap-6 sm:gap-10"
            >
              <div className="flex flex-col">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tracking-tight">
                  {profile.years_coding}
                </span>
                <span className="text-[11px] uppercase tracking-[0.15em] font-mono text-[var(--text-muted)] font-semibold mt-0.5">
                  Years Coding
                </span>
              </div>

              <div className="hidden sm:block w-[1px] h-10 bg-[var(--border)]" />

              <div className="flex flex-col">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tracking-tight">
                  {profile.projects_completed}
                </span>
                <span className="text-[11px] uppercase tracking-[0.15em] font-mono text-[var(--text-muted)] font-semibold mt-0.5">
                  Projects Built
                </span>
              </div>

              <div className="hidden sm:block w-[1px] h-10 bg-[var(--border)]" />

              <div className="flex flex-col">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tracking-tight">
                  {profile.dsa_problems}
                </span>
                <span className="text-[11px] uppercase tracking-[0.15em] font-mono text-[var(--text-muted)] font-semibold mt-0.5">
                  DSA Problems
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop 5 cols, Mobile order-1, top-aligned with text) */}
          <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center lg:pt-6 relative">
            <div className="relative group">
              {/* Lazy 3D floating geometry scene beside/behind photo on >= 1024px */}
              {canUseHero3D && (
                <Suspense fallback={null}>
                  <Hero3DScene strength={effectStrength} />
                </Suspense>
              )}

              {/* Pulsing Blurred Glow Backdrop (primary backdrop on < 1024px or when 3D canvas is off) */}
              <div
                ref={photoBackdropRef}
                className={`absolute -inset-4 rounded-full bg-[var(--accent)] blur-2xl animate-pulse-glow pointer-events-none will-change-transform ${
                  canUseHero3D ? 'opacity-15 dark:opacity-20' : 'opacity-25 dark:opacity-35'
                }`}
                aria-hidden="true"
              />

              {/* Rotating Conic Gradient Outer Ring */}
              <div
                className="absolute -inset-2.5 rounded-full p-[3px] animate-spin-slow pointer-events-none"
                style={{
                  background:
                    'conic-gradient(from 0deg, var(--accent), var(--accent-glow-1), transparent 40%, var(--accent) 70%, var(--glow-2))',
                }}
                aria-hidden="true"
              />

              {/* Profile Image or rounded </> fallback emblem with 3D tilt */}
              <Tilt3D
                liftPx={0}
                glareOpacity={0.18}
                className="relative w-60 h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full ring-6 ring-white dark:ring-[#141416] bg-[var(--bg-alt)] z-10"
                style={{
                  boxShadow:
                    '0 20px 60px -15px color-mix(in srgb, var(--accent) 45%, transparent)',
                }}
              >
                <div className="w-full h-full rounded-full overflow-hidden">
                  {profile.photo ? (
                    <img
                      src={withCacheBust(profile.photo)}
                      alt={profile.name}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div
                      data-testid="hero-photo-fallback"
                      className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[var(--accent)] to-[var(--accent-hover)]"
                    >
                      <Code2
                        size={76}
                        className="stroke-[2]"
                        style={{ color: 'var(--accent-fg, #FFFFFF)' }}
                      />
                    </div>
                  )}
                </div>
              </Tilt3D>

              {/* Bottom-right floating badge: Available for Hire */}
              {profile.available_for_hire && (
                <div
                  data-testid="hero-available-badge"
                  className="absolute -bottom-3 -right-2 z-20 inline-flex items-center gap-2.5 bg-white dark:bg-[#141416] py-2 px-4 rounded-full shadow-xl border border-[var(--border)]"
                >
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold tracking-tight text-[var(--text)] whitespace-nowrap">
                    Available for Hire
                  </span>
                </div>
              )}
            </div>

            {/* Interactive 3D-tilting Live Code Card */}
            <CodingShowcaseCard />
          </div>
        </div>
      </div>
    </section>
  );
};
