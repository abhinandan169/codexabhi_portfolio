import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../../types';
import { Github, ExternalLink, Star, ArrowUpRight, X, FolderGit2, Check } from 'lucide-react';
import { api } from '../../services/api';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle, Magnetic, Tilt3D } from '../common/MotionPrimitives';

interface ProjectsProps {
  projects: Project[];
}

export const Projects: React.FC<ProjectsProps> = ({ projects }) => {
  const published = projects.filter((p) => p.status === 'published' && !p.hidden);
  const [filter, setFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const dynamicCategories = ['All', ...Array.from(new Set(published.map((p) => p.category).filter(Boolean)))];
  const categories = dynamicCategories.length > 1 ? dynamicCategories : ['All', 'Python', 'Web Development'];

  const filteredProjects =
    filter === 'All' ? published : published.filter((p) => p.category === filter);

  const pinnedProject = published.find((p) => p.pinned) || published[0];
  const gridProjects = filteredProjects.filter((p) => p.id !== pinnedProject?.id || filter !== 'All');

  const handleProjectClick = (proj: Project) => {
    void api.trackEvent('project_click', proj.title);
    setSelectedProject(proj);
  };

  return (
    <section id="projects" data-testid="projects-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">Projects</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              Selected <span className="text-[var(--accent)]">work.</span>
            </AnimatedSectionTitle>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2">
              Filter by category to explore what interests you.
            </p>
          </div>

          {/* Filter Pills (Horizontal Scroll on Mobile) */}
          <div className="flex items-center gap-1.5 p-1 bg-[var(--bg-alt)] rounded-full border border-[var(--border)] overflow-x-auto max-w-full">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                data-testid={`project-filter-${cat.toLowerCase().replace(/[\s/]+/g, '-')}`}
                style={filter === cat ? { color: 'var(--accent-fg, #FFFFFF)' } : undefined}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-[var(--accent)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured / Pinned Project Card (Big 2-col card) */}
        {pinnedProject && filter === 'All' && (
          <Tilt3D
            data-testid="featured-project-card"
            maxDeg={4}
            className="glow-card mb-12 bg-[var(--bg-alt)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm hover:shadow-lg transition-all"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Info */}
              <div className="lg:col-span-6 flex flex-col items-start">
                <div className="flex items-center gap-2 mb-4">
                  <span className="badge-red">
                    <Star size={13} className="fill-[var(--accent)]" />
                    <span>Featured Deployment</span>
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    · {pinnedProject.category}
                  </span>
                </div>

                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text)] mb-3 tracking-tight">
                  {pinnedProject.title}
                </h3>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                  {pinnedProject.description}
                </p>

                {pinnedProject.highlights && (
                  <div className="space-y-2 mb-6 w-full">
                    {pinnedProject.highlights.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <Check size={14} className="text-[var(--accent)] shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tech tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {pinnedProject.tech.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-md text-xs font-mono bg-white dark:bg-[#141416] border border-[var(--border)] text-[var(--text)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <a
                      href={pinnedProject.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="featured-project-live-btn"
                      className="btn-primary text-xs !py-2.5 !px-5"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight size={16} />
                    </a>
                  </Magnetic>

                  <a
                    href={pinnedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="featured-project-github-btn"
                    className="btn-secondary text-xs !py-2.5 !px-5"
                  >
                    <Github size={16} />
                    <span>Source Code</span>
                  </a>

                  <Link
                    to={`/projects/${pinnedProject.slug || pinnedProject.id}`}
                    data-testid="featured-project-details-btn"
                    className="btn-secondary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
                  >
                    <span>View Case Study</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Right Column: Screenshot with Hover Preview */}
              <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[var(--border)] shadow-md bg-white dark:bg-[#141416] group">
                <div
                  className="aspect-[16/10] overflow-hidden cursor-pointer relative"
                  onClick={() => handleProjectClick(pinnedProject)}
                >
                  <ProjectCardMedia project={pinnedProject} />
                </div>
              </div>
            </div>
          </Tilt3D>
        )}

        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-[var(--border)] bg-[var(--bg-alt)] text-sm text-[var(--text-secondary)]">
            Nothing here yet
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {gridProjects.map((proj) => (
            <Tilt3D
              key={proj.id}
              data-testid={`project-card-${proj.id}`}
              className="card-soft glow-card flex flex-col justify-between group"
            >
              <div className="overflow-hidden rounded-[inherit] flex flex-col justify-between h-full">
                <div>
                  {/* Thumbnail / Hover Preview */}
                  <div
                    className="aspect-[16/9] w-full overflow-hidden bg-[var(--bg-alt)] border-b border-[var(--border)] cursor-pointer relative"
                    onClick={() => handleProjectClick(proj)}
                  >
                    <ProjectCardMedia project={proj} />
                    <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-mono font-medium text-[var(--text)] border border-[var(--border)] shadow-sm pointer-events-none z-10">
                      {proj.category}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3
                      onClick={() => handleProjectClick(proj)}
                      className="font-heading font-bold text-lg text-[var(--text)] mb-2.5 group-hover:text-[var(--accent)] transition-colors cursor-pointer line-clamp-1"
                    >
                      {proj.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3 mb-5">
                      {proj.description}
                    </p>

                    {/* Tech badges */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {proj.tech.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                      {proj.tech.length > 4 && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono text-[var(--text-muted)]">
                          +{proj.tech.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Links */}
                <div className="p-6 pt-0 flex items-center justify-between border-t border-[var(--border-soft)] mt-4">
                  <Link
                    to={`/projects/${proj.slug || proj.id}`}
                    data-testid={`project-details-${proj.id}`}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight size={14} />
                  </Link>

                  <div className="flex items-center gap-2">
                    <a
                      href={proj.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`project-github-${proj.id}`}
                      aria-label="GitHub repository"
                      className="p-2 rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] transition-colors"
                    >
                      <Github size={15} />
                    </a>
                    <a
                      href={proj.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`project-live-${proj.id}`}
                      aria-label="Live Demo"
                      className="p-2 rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-alt)] transition-colors"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </div>
              </div>
            </Tilt3D>
          ))}
        </div>
        )}
      </div>

      {/* Project Lightbox Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            data-testid="project-lightbox-modal"
            className="card-soft max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 relative shadow-2xl"
          >
            <button
              onClick={() => setSelectedProject(null)}
              data-testid="modal-close-btn"
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] transition-colors"
            >
              <X size={18} />
            </button>

            {selectedProject.image && (
              <div className="mb-6 rounded-2xl overflow-hidden aspect-[16/9] border border-[var(--border)]">
                <img
                  src={withCacheBust(selectedProject.image)}
                  alt={selectedProject.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center gap-2 mb-2">
              <span className="badge-red">{selectedProject.category}</span>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                · {selectedProject.date}
              </span>
            </div>

            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text)] mb-4">
              {selectedProject.title}
            </h3>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
              {selectedProject.description}
            </p>

            {selectedProject.highlights && (
              <div className="mb-6 p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2.5">
                  Key Technical Achievements
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                  {selectedProject.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-8">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2.5">
                Technology Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedProject.tech.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-md text-xs font-mono bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-soft)]">
              <a
                href={selectedProject.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs"
              >
                <span>Open Live Project</span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href={selectedProject.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <Github size={16} />
                <span>View GitHub Repository</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

interface ProjectCardMediaProps {
  project: Project;
}

const ProjectCardMedia: React.FC<ProjectCardMediaProps> = ({ project }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mediaLoaded, setMediaLoaded] = useState(false);

  const hasImage = Boolean(project.image && project.image.trim());
  const hasVideo = Boolean(project.preview_video && project.preview_video.trim());
  const hasGif = Boolean(project.preview_gif && project.preview_gif.trim());

  return (
    <div
      className="w-full h-full relative overflow-hidden bg-zinc-100 dark:bg-zinc-900"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Fallback Static Screenshot with subtle zoom or clean icon card when no image */}
      {hasImage ? (
        <img
          src={withCacheBust(project.image)}
          alt={project.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setMediaLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-700 ${
            isHovered ? 'scale-105' : 'scale-100'
          } ${mediaLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <div
          className={`w-full h-full flex flex-col items-center justify-center gap-2 p-6 bg-[var(--bg-alt)] text-[var(--text-muted)] transition-transform duration-500 ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center shadow-sm">
            <FolderGit2 size={24} />
          </div>
          <span className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
            {project.category}
          </span>
        </div>
      )}

      {/* Looping Video Preview on Hover if available */}
      {hasVideo && isHovered && (
        <video
          src={withCacheBust(project.preview_video)}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 animate-in fade-in duration-300"
        />
      )}

      {/* Looping GIF Preview on Hover if available and no video */}
      {!hasVideo && hasGif && isHovered && (
        <img
          src={withCacheBust(project.preview_gif)}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover z-0 animate-in fade-in duration-300"
        />
      )}

      {/* Indicator Badge when video/gif is active */}
      {isHovered && (hasVideo || hasGif) && (
        <div className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/75 text-white backdrop-blur-sm border border-white/20 flex items-center gap-1.5 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" />
          <span>{hasVideo ? 'Live Preview' : 'GIF Loop'}</span>
        </div>
      )}
    </div>
  );
};
