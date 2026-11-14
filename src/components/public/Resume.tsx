import React from 'react';
import { Profile } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import {
  Download,
  Eye,
  Share2,
  Cpu,
  FolderGit2,
  GraduationCap,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle, Magnetic } from '../common/MotionPrimitives';

interface ResumeProps {
  profile: Profile;
}

function isValidResumeUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.length > 0 && trimmed !== '#resume';
}

function dataUrlToBlobUrl(dataUrl: string): string {
  try {
    const [header, base64] = dataUrl.split(',');
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return dataUrl;
  }
}

function getChipIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('skill')) return <Cpu size={13} className="text-[var(--accent)] shrink-0" />;
  if (lower.includes('project'))
    return <FolderGit2 size={13} className="text-[var(--accent)] shrink-0" />;
  if (lower.includes('education') || lower.includes('school') || lower.includes('college'))
    return <GraduationCap size={13} className="text-[var(--accent)] shrink-0" />;
  if (lower.includes('cert')) return <Award size={13} className="text-[var(--accent)] shrink-0" />;
  return <CheckCircle2 size={13} className="text-[var(--accent)] shrink-0" />;
}

export const ResumeSection: React.FC<ResumeProps> = ({ profile }) => {
  const { theme, resolvedIsDark } = useTheme();
  const hasResume = isValidResumeUrl(profile.resume_url);
  const safeName = (profile.name || 'Resume').replace(/[^a-zA-Z0-9_-]+/g, '_');

  const chips =
    profile.show_resume_chips !== false
      ? profile.resume_chips ?? ['Skills', 'Projects', 'Education', 'Certificates']
      : [];

  const fileMetaParts = [
    profile.resume_file_type || 'PDF',
    profile.resume_file_size || '',
    profile.resume_updated_at ? `Updated ${profile.resume_updated_at}` : '',
  ].filter(Boolean);

  const handleDownload = () => {
    if (!hasResume) {
      toast.info('Resume Coming Soon');
      return;
    }

    void api.trackEvent('resume', 'Download Section');
    toast.success('Downloading resume...');

    const href = profile.resume_url.startsWith('data:')
      ? dataUrlToBlobUrl(profile.resume_url)
      : withCacheBust(profile.resume_url);

    const link = document.createElement('a');
    link.href = href;
    link.download = `${safeName}_Resume.pdf`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleView = () => {
    if (!hasResume) {
      toast.info('Resume Coming Soon');
      return;
    }

    const href = profile.resume_url.startsWith('data:')
      ? dataUrlToBlobUrl(profile.resume_url)
      : withCacheBust(profile.resume_url);

    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (!hasResume) {
      toast.info('Resume Coming Soon');
      return;
    }

    const shareUrl = profile.resume_url.startsWith('http')
      ? profile.resume_url
      : `${window.location.origin}/#resume`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.name || 'My'} - Resume`,
          text: `Check out ${profile.name || 'my'} resume and projects.`,
          url: shareUrl,
        });
        toast.success('Resume link shared');
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Resume link copied');
    } catch {
      toast.success('Resume link copied');
    }
  };

  const animationsOn = theme.animationsEnabled !== false;

  return (
    <section id="resume" data-testid="resume-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card-soft glow-card rounded-3xl relative border border-[var(--border)]">
          <div
            className="overflow-hidden rounded-[inherit] relative p-8 sm:p-12 lg:p-14"
            style={{
              background:
                'linear-gradient(135deg, var(--bg) 0%, color-mix(in srgb, var(--accent-light) 38%, var(--bg)) 100%)',
            }}
          >
          {/* Decorative Dot-Grid Background (strongest on right behind preview, fades left) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
              opacity: resolvedIsDark ? 0.5 : 0.9,
              maskImage:
                'radial-gradient(ellipse 75% 85% at 78% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 85% at 78% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)',
            }}
          />

          {/* Top-right Accent Glow Circle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl"
            style={{
              backgroundColor: 'var(--accent)',
              opacity: resolvedIsDark ? 0.1 : 0.2,
            }}
          />

          {/* Bottom-left Accent Glow Circle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full blur-3xl"
            style={{
              backgroundColor: 'var(--accent)',
              opacity: resolvedIsDark ? 0.06 : 0.12,
            }}
          />

          {/* Huge Faint </> Watermark Behind Preview */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-4 lg:right-12 top-1/2 -translate-y-1/2 font-mono font-extrabold text-[12rem] sm:text-[15rem] lg:text-[18rem] leading-none -rotate-12 tracking-tighter"
            style={{
              color: 'var(--accent)',
              opacity: resolvedIsDark ? 0.03 : 0.045,
            }}
          >
            &lt;/&gt;
          </div>

          {/* Tight 12-Column Content Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Side (7 cols on lg) */}
            <div className="lg:col-span-7">
              <span className="eyebrow-label">Resume</span>

              <AnimatedSectionTitle className="font-heading text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight mt-2">
                Grab a copy of my{' '}
                <span style={{ color: 'var(--accent)' }}>resume.</span>
              </AnimatedSectionTitle>

              <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
                {hasResume
                  ? 'Get the latest snapshot of my experience, skills and projects.'
                  : "Resume Coming Soon — I'm polishing it up."}
              </p>

              {/* "What's inside" Chips */}
              {chips.length > 0 && (
                <div
                  data-testid="resume-whats-inside-chips"
                  className="mt-5 flex flex-wrap items-center gap-2"
                >
                  {chips.map((chip, idx) => (
                    <span
                      key={`${chip}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {getChipIcon(chip)}
                      <span>{chip}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons (full width on < 400px screens) */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Magnetic className="inline-flex w-full min-[400px]:w-auto">
                  <button
                    type="button"
                    onClick={handleDownload}
                    data-testid="resume-download-btn"
                    title={hasResume ? 'Download resume PDF' : 'Coming soon'}
                    className={`btn-primary w-full min-[400px]:w-auto text-xs sm:text-sm !py-2.5 !px-5 ${
                      !hasResume ? 'opacity-70' : ''
                    }`}
                  >
                    <Download size={16} />
                    <span>Download</span>
                  </button>
                </Magnetic>

                <button
                  type="button"
                  onClick={handleView}
                  data-testid="resume-view-btn"
                  title={hasResume ? 'Open resume in a new tab' : 'Coming soon'}
                  className={`btn-secondary w-full min-[400px]:w-auto text-xs sm:text-sm !py-2.5 !px-5 ${
                    !hasResume ? 'opacity-70' : ''
                  }`}
                >
                  <Eye size={16} />
                  <span>View</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  data-testid="resume-share-btn"
                  aria-label="Share resume"
                  title={hasResume ? 'Share resume link' : 'Coming soon'}
                  className={`btn-secondary w-full min-[400px]:w-auto text-xs sm:text-sm !py-2.5 !px-5 ${
                    !hasResume ? 'opacity-70' : ''
                  }`}
                >
                  <Share2 size={16} />
                  <span>Share</span>
                </button>
              </div>

              {/* File Info Line (hidden when no resume uploaded) */}
              {hasResume && fileMetaParts.length > 0 && (
                <p
                  data-testid="resume-file-meta"
                  className="mt-3 text-xs font-mono text-[var(--text-muted)]"
                >
                  {fileMetaParts.join(' · ')}
                </p>
              )}
            </div>

            {/* Right Side: Stacked Paper Resume Preview (5 cols on lg) */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                className={`group relative w-full max-w-[14rem] sm:max-w-[16rem] lg:max-w-[18rem] py-2 ${
                  animationsOn ? 'animate-resume-float' : ''
                }`}
              >
                {/* Back Sheet 1 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 aspect-[3/4] rounded-xl border border-[var(--border)] bg-[var(--bg)] shadow-md opacity-55 -rotate-6 translate-x-3 translate-y-3 transition-transform duration-300 group-hover:-rotate-8 group-hover:translate-x-4"
                />

                {/* Back Sheet 2 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 aspect-[3/4] rounded-xl border border-[var(--border)] bg-[var(--bg)] shadow-lg opacity-75 rotate-[5deg] -translate-x-2.5 translate-y-2 transition-transform duration-300 group-hover:rotate-[7deg] group-hover:-translate-x-4"
                />

                {/* Front Main Sheet */}
                <div
                  data-testid="resume-front-sheet"
                  className="relative aspect-[3/4] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] shadow-xl ring-1 ring-[var(--border)] overflow-hidden transition-transform duration-300 group-hover:-translate-y-1.5"
                >
                  {/* Top-right Round Accent Download Badge */}
                  <button
                    type="button"
                    onClick={handleDownload}
                    aria-label="Download resume"
                    title={hasResume ? 'Download resume' : 'Coming soon'}
                    data-testid="resume-preview-download-badge"
                    className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    <Download size={16} />
                  </button>

                  {profile.resume_preview_image ? (
                    <img
                      src={withCacheBust(profile.resume_preview_image)}
                      alt={`${profile.name || 'Abhinandan Kumar'} resume preview`}
                      loading="lazy"
                      className="w-full h-full object-contain scale-[1.05]"
                    />
                  ) : (
                    /* Neat Skeleton Resume */
                    <div
                      data-testid="resume-preview-skeleton"
                      className="w-full h-full p-5 sm:p-6 flex flex-col justify-between select-none"
                    >
                      <div className="space-y-4">
                        {/* Header: small photo circle + 2 bold lines for name and role */}
                        <div className="flex items-center gap-3 pr-8">
                          <div
                            className="w-9 h-9 rounded-full shrink-0 border border-[var(--border)]"
                            style={{ backgroundColor: 'var(--accent-light)' }}
                          />
                          <div className="flex-1 space-y-2 min-w-0">
                            <div
                              className="h-2.5 w-3/4 rounded-full"
                              style={{ backgroundColor: 'var(--text)', opacity: 0.2 }}
                            />
                            <div
                              className="h-2 w-1/2 rounded-full"
                              style={{ backgroundColor: 'var(--text)', opacity: 0.12 }}
                            />
                          </div>
                        </div>

                        <div
                          className="h-px w-full"
                          style={{ backgroundColor: 'var(--border)' }}
                        />

                        {/* Summary gray lines */}
                        <div className="space-y-2">
                          <div
                            className="h-2 w-full rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                          <div
                            className="h-2 w-5/6 rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                          <div
                            className="h-2 w-4/6 rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                        </div>

                        {/* 3 small accent-colored rounded bars as skills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <div
                            className="h-3 w-12 rounded-full"
                            style={{ backgroundColor: 'var(--accent)', opacity: 0.78 }}
                          />
                          <div
                            className="h-3 w-14 rounded-full"
                            style={{ backgroundColor: 'var(--accent)', opacity: 0.62 }}
                          />
                          <div
                            className="h-3 w-10 rounded-full"
                            style={{ backgroundColor: 'var(--accent)', opacity: 0.78 }}
                          />
                        </div>

                        {/* Experience / Education gray lines */}
                        <div className="space-y-2 pt-1">
                          <div
                            className="h-2 w-1/3 rounded-full"
                            style={{ backgroundColor: 'var(--text)', opacity: 0.14 }}
                          />
                          <div
                            className="h-2 w-full rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                          <div
                            className="h-2 w-11/12 rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                          <div
                            className="h-2 w-3/4 rounded-full"
                            style={{ backgroundColor: 'var(--border)' }}
                          />
                        </div>
                      </div>

                      {/* Bottom Mono Label */}
                      <div className="pt-3 border-t border-[var(--border-soft)] flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                          Resume Preview
                        </span>
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: 'var(--accent)', opacity: 0.7 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};
