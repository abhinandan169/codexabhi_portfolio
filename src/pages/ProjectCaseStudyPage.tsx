import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Layers,
  X,
  Maximize2,
  Share2,
} from 'lucide-react';
import { api, defaultProfile, defaultSocialLinks } from '../services/api';
import { Project, Profile, SocialLink } from '../types';
import { withCacheBust } from '../lib/storage';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';
import { CustomCursor } from '../components/public/CustomCursor';
import { SEO } from '../components/common/SEO';
import { toast } from 'sonner';

export const ProjectCaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(defaultSocialLinks);
  const [project, setProject] = useState<Project | null>(null);
  const [nextProject, setNextProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(() => Boolean(slug));
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;

    let active = true;

    void (async () => {
      setLoading(true);
      try {
        const [p, sl, projects] = await Promise.all([
          api.getProfile(),
          api.getSocialLinks(),
          api.getProjects(),
        ]);
        if (!active) return;

        setProfile(p);
        setSocialLinks(sl);

        const allProjects = projects.filter((proj) => proj.status === 'published');
        const currentIndex = allProjects.findIndex((proj) => proj.slug === slug || proj.id === slug);

        if (currentIndex !== -1) {
          const current = allProjects[currentIndex];
          setProject(current);
          const nextIndex = (currentIndex + 1) % allProjects.length;
          setNextProject(allProjects[nextIndex]);
        } else {
          setProject(null);
          setNextProject(null);
        }
      } catch (err) {
        console.warn('Could not load project case study:', err);
        if (active) setProject(null);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    if (!project) return;
    const shareData = {
      title: `${project.title} — Technical Case Study`,
      text: project.description,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Case study link shared!');
      } catch {
        // user cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Case study link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between">
        <Navbar profile={profile} />
        <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-8 animate-pulse">
          <div className="h-4 w-36 rounded bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="h-12 w-3/4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="h-6 w-2/3 rounded bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="aspect-[16/9] w-full rounded-3xl bg-[var(--bg-alt)] border border-[var(--border)]" />
        </main>
        <Footer profile={profile} socialLinks={socialLinks} />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between">
        <SEO title="Case Study Not Found" profile={profile} socialLinks={socialLinks} />
        <Navbar profile={profile} />
        <div className="max-w-xl mx-auto text-center px-4 py-36">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center mx-auto mb-4 font-bold text-2xl">
            404
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-[var(--text)] mb-3">
            Case Study Not Found
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            The project case study you requested could not be located or may have been drafted.
          </p>
          <Link to="/#projects" className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Return to Portfolio</span>
          </Link>
        </div>
        <Footer profile={profile} socialLinks={socialLinks} />
      </div>
    );
  }

  const primaryImage = project.image ? withCacheBust(project.image) : '';
  const galleryImages = (
    project.gallery && project.gallery.length > 0
      ? project.gallery
      : primaryImage
      ? [primaryImage]
      : []
  )
    .filter(Boolean)
    .map((img) => withCacheBust(img));

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 relative selection:bg-[var(--accent)] selection:text-white">
      <SEO
        title={`${project.title} — Case Study`}
        description={project.description}
        image={primaryImage || undefined}
        profile={profile}
        socialLinks={socialLinks}
      />
      <CustomCursor />
      <Navbar profile={profile} />

      <main className="pt-24 sm:pt-32 pb-24">
        {/* Breadcrumb Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="flex items-center justify-between">
            <Link
              to="/#projects"
              data-testid="back-to-projects-link"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to All Projects</span>
            </Link>

            <button
              onClick={handleShare}
              data-testid="share-case-study-btn"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)] rounded-full px-3 py-1 bg-[var(--bg-alt)] transition-colors"
            >
              <Share2 size={13} />
              <span>Share Case Study</span>
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <section data-testid="case-study-hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="mb-4">
            <span className="eyebrow-label">Engineering Case Study</span>
          </div>

          <h1
            data-testid="case-study-title"
            className="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[var(--text)] tracking-tight leading-[1.08] mb-6 max-w-4xl text-balance"
          >
            {project.title}
          </h1>

          <p
            data-testid="case-study-summary"
            className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-3xl mb-8"
          >
            {project.description}
          </p>

          {/* Meta Information Strip */}
          <div className="card-soft p-5 sm:p-6 bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl mb-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] font-semibold block mb-1">
                  My Engineering Role
                </span>
                <span className="text-sm font-bold text-[var(--text)]">
                  {project.role || 'Full-Stack Engineer'}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] font-semibold block mb-1">
                  Timeline / Duration
                </span>
                <span className="text-sm font-bold text-[var(--text)]">
                  {project.duration || project.date}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] font-semibold block mb-1">
                  System Domain
                </span>
                <span className="text-sm font-bold text-[var(--accent)] font-mono">
                  {project.category}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] font-semibold block mb-1">
                  Release Status
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Production Live</span>
                </span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="case-study-live-btn"
              className="btn-primary"
            >
              <span>Launch Live System Demo</span>
              <ExternalLink size={16} />
            </a>

            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="case-study-github-btn"
              className="btn-secondary"
            >
              <Github size={16} />
              <span>Explore GitHub Repository</span>
            </a>
          </div>
        </section>

        {/* Primary Banner Screenshot */}
        {primaryImage && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
            <div
              onClick={() => setLightboxImage(primaryImage)}
              className="group relative rounded-3xl overflow-hidden border border-[var(--border)] shadow-xl cursor-pointer bg-[var(--bg-alt)] aspect-[16/9]"
            >
              <img
                src={primaryImage}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="px-4 py-2 rounded-full bg-white dark:bg-[#141416] text-[var(--text)] text-xs font-semibold shadow-lg flex items-center gap-2">
                  <Maximize2 size={14} />
                  <span>Click to Expand High-Resolution Preview</span>
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Problem & Solution Deep Dive (2-Column Grid) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* The Problem */}
            <div className="card-soft p-8 bg-white dark:bg-[#141416] border border-[var(--border)] rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <AlertCircle size={20} />
                  </div>
                  <h2 className="font-heading font-extrabold text-2xl text-[var(--text)]">
                    The Problem
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.8] whitespace-pre-wrap">
                  {project.problem ||
                    'This project solves a real everyday problem by keeping the workflow clear, fast, and easy to use.'}
                </p>
              </div>
            </div>

            {/* The Solution */}
            <div className="card-soft p-8 bg-white dark:bg-[#141416] border border-[var(--border)] rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center">
                    <Lightbulb size={20} />
                  </div>
                  <h2 className="font-heading font-extrabold text-2xl text-[var(--text)]">
                    The Solution
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.8] whitespace-pre-wrap">
                  {project.solution ||
                    'Built with clean code and simple tools so users can get their task done without extra steps.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        {project.features && project.features.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
            <div className="card-soft p-8 sm:p-10 bg-[var(--bg-alt)] border border-[var(--border)] rounded-3xl">
              <div className="mb-6">
                <span className="eyebrow-label">Features</span>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text)] mt-2">
                  Key Features
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-[var(--border)] flex items-start gap-3"
                  >
                    <CheckCircle2 size={18} className="text-[var(--accent)] shrink-0 mt-0.5" />
                    <span className="text-sm text-[var(--text)] font-medium leading-relaxed">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Technology Stack Breakdown */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="card-soft p-8 sm:p-10 bg-white dark:bg-[#141416] border border-[var(--border)] rounded-2xl">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center">
                <Layers size={20} />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-2xl text-[var(--text)]">
                  Tools &amp; Tech Used
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">Libraries and tools used to build this project</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {project.tech.map((t) => (
                <div
                  key={t}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--text)] flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Screenshots Gallery with Lightbox */}
        {galleryImages.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
            <div className="mb-6">
              <span className="eyebrow-label">Gallery</span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text)] mt-2">
                Project Screenshots
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {galleryImages.map((imgUrl, i) => (
                <div
                  key={i}
                  onClick={() => setLightboxImage(imgUrl)}
                  className="group relative rounded-2xl overflow-hidden border border-[var(--border)] aspect-[16/10] bg-[var(--bg-alt)] shadow-md cursor-pointer"
                >
                  <img
                    src={imgUrl}
                    alt={`${project.title} screenshot ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3.5 py-1.5 rounded-full bg-white text-[var(--text)] text-xs font-semibold shadow-md flex items-center gap-1.5">
                      <Maximize2 size={13} />
                      <span>View Image</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Challenges & What I Learned */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Technical Challenges */}
            <div className="card-soft p-8 bg-white dark:bg-[#141416] border border-[var(--border)] rounded-2xl">
              <h3 className="font-heading font-extrabold text-xl text-[var(--text)] mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Challenges Faced</span>
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                {project.challenges ||
                  'Keeping the code simple and organized while making sure all edge cases and user inputs work cleanly.'}
              </p>
            </div>

            {/* What I Learned */}
            <div className="card-soft p-8 bg-white dark:bg-[#141416] border border-[var(--border)] rounded-2xl">
              <h3 className="font-heading font-extrabold text-xl text-[var(--text)] mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>What I Learned</span>
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                {project.learnings ||
                  'How to plan a project before writing code, break tasks into small functions, and test every part step by step.'}
              </p>
            </div>
          </div>
        </section>

        {/* "Next Project" Navigation Card */}
        {nextProject && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to={`/projects/${nextProject.slug || nextProject.id}`}
              data-testid="next-project-card"
              className="group block card-soft p-8 sm:p-10 bg-[var(--bg-alt)] border border-[var(--border)] rounded-3xl hover:border-[var(--accent)] hover:shadow-xl transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-[var(--accent)] font-semibold mb-2">
                    <span>Up Next</span>
                    <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {nextProject.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-2 line-clamp-1 max-w-2xl">
                    {nextProject.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-xs font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    Read Next Case Study
                  </span>
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-[#141416] border border-[var(--border)] flex items-center justify-center text-[var(--text)] group-hover:bg-[var(--accent)] group-hover:text-white group-hover:border-[var(--accent)] transition-all">
                    <ArrowRight size={18} />
                  </div>
                </div>
              </div>
            </Link>
          </section>
        )}
      </main>

      <Footer profile={profile} socialLinks={socialLinks} />

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 p-2 text-white hover:text-gray-300"
              aria-label="Close image viewer"
            >
              <X size={24} />
            </button>
            <img
              src={lightboxImage}
              alt="Expanded preview"
              referrerPolicy="no-referrer"
              className="max-h-[85vh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
