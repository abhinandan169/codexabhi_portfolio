import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Skill, Project } from '../../types';
import { api, defaultProjects } from '../../services/api';
import { ArrowUpRight } from 'lucide-react';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface SkillsProps {
  skills: Skill[];
  projects?: Project[];
}

export const Skills: React.FC<SkillsProps> = ({ skills, projects: propProjects }) => {
  const publishedSkills = skills.filter((s) => s.status === 'published');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isInView, setIsInView] = useState(false);
  const [fetchedProjects, setFetchedProjects] = useState<Project[]>(
    (propProjects ?? defaultProjects).filter((p) => p.status === 'published')
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (propProjects !== undefined) return;
    let active = true;
    void (async () => {
      try {
        const list = await api.getProjects();
        if (active) setFetchedProjects(list.filter((p) => p.status === 'published'));
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, [propProjects]);

  const projects = propProjects
    ? propProjects.filter((p) => p.status === 'published')
    : fetchedProjects;

  const categories = ['All', 'Frontend', 'Backend', 'Database', 'DevOps & Tools', 'Languages'];

  const filteredSkills =
    selectedCategory === 'All'
      ? publishedSkills
      : publishedSkills.filter((s) => s.category === selectedCategory);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.15 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Helper to find projects where this skill was used
  const getProofProjects = (skillName: string): Project[] => {
    const skillTerms = skillName
      .toLowerCase()
      .split(/[&/,\s]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 2 && !['and', 'tools', 'languages'].includes(t));

    return projects.filter((proj) => {
      const projTech = proj.tech.map((t) => t.toLowerCase());
      return skillTerms.some((term) =>
        projTech.some((tech) => tech.includes(term) || term.includes(tech))
      );
    });
  };

  return (
    <section
      id="skills"
      ref={containerRef}
      data-testid="skills-section"
      className="section-y bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">My skills</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              Technologies I <span className="text-[var(--accent)]">work with.</span>
            </AnimatedSectionTitle>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2">
              The tools I use to build my projects.
            </p>
          </div>

          {/* Category Filter Pills (Horizontal scroll on mobile) */}
          <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#141416] rounded-full border border-[var(--border)] shadow-sm overflow-x-auto max-w-full">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                data-testid={`skill-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                style={
                  selectedCategory === cat
                    ? { color: 'var(--accent-fg, #FFFFFF)' }
                    : undefined
                }
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[var(--accent)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-[var(--border)] bg-white dark:bg-[#141416] text-sm text-[var(--text-secondary)]">
            Nothing here yet
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {filteredSkills.map((skill, index) => {
            const proofProjects = getProofProjects(skill.name);

            return (
              <div
                key={skill.id}
                data-testid={`skill-card-${skill.id}`}
                className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-bold text-base text-[var(--text)]">
                        {skill.name}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] font-mono">
                        · {skill.category}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-bold text-[var(--accent)]">
                      {skill.level}%
                    </span>
                  </div>

                  {/* 10px-high progress bar */}
                  <div className="w-full h-2.5 bg-[#F3F4F6] dark:bg-[#202024] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: isInView ? `${skill.level}%` : '0%',
                        background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-hover) 100%)',
                        transitionDelay: `${index * 80}ms`,
                      }}
                    />
                  </div>
                </div>

                {/* Skills With Proof: Clickable project chips */}
                {proofProjects.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-[var(--border-soft)] flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold shrink-0 mr-1">
                      Proof in:
                    </span>
                    {proofProjects.slice(0, 3).map((p) => (
                      <Link
                        key={p.id}
                        to={`/projects/${p.slug || p.id}`}
                        data-testid={`skill-proof-${skill.id}-${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[var(--bg-alt)] hover:bg-[var(--accent-light)] text-[var(--text-secondary)] hover:text-[var(--accent)] border border-[var(--border)] hover:border-[var(--accent)] transition-all group"
                        title={`View ${p.title} Case Study`}
                      >
                        <span className="max-w-[150px] truncate">{p.title.split(':')[0]}</span>
                        <ArrowUpRight size={11} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[var(--accent)]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
};
