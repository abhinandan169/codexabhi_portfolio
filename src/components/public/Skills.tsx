import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Skill, Project } from '../../types';
import { api, defaultProjects } from '../../services/api';
import {
  ArrowUpRight,
  Code2,
  Database,
  Layout,
  MonitorSmartphone,
  Server,
  Webhook,
  Wrench,
  Layers,
} from 'lucide-react';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface SkillsProps {
  skills: Skill[];
  projects?: Project[];
}

interface SkillLogoInfo {
  url: string;
  invertInDark?: boolean;
}

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';

const SKILL_LOGO_MAP: Array<{ match: string[]; logo: SkillLogoInfo }> = [
  { match: ['python'], logo: { url: `${DEVICON_BASE}/python/python-original.svg` } },
  { match: ['fastapi'], logo: { url: `${DEVICON_BASE}/fastapi/fastapi-original.svg` } },
  { match: ['django'], logo: { url: `${DEVICON_BASE}/django/django-plain.svg`, invertInDark: true } },
  { match: ['flask'], logo: { url: `${DEVICON_BASE}/flask/flask-original.svg`, invertInDark: true } },
  { match: ['tailwind'], logo: { url: `${DEVICON_BASE}/tailwindcss/tailwindcss-original.svg` } },
  { match: ['bootstrap'], logo: { url: `${DEVICON_BASE}/bootstrap/bootstrap-original.svg` } },
  { match: ['html'], logo: { url: `${DEVICON_BASE}/html5/html5-original.svg` } },
  { match: ['css'], logo: { url: `${DEVICON_BASE}/css3/css3-original.svg` } },
  { match: ['next.js', 'nextjs'], logo: { url: `${DEVICON_BASE}/nextjs/nextjs-original.svg`, invertInDark: true } },
  { match: ['react'], logo: { url: `${DEVICON_BASE}/react/react-original.svg` } },
  { match: ['typescript'], logo: { url: `${DEVICON_BASE}/typescript/typescript-original.svg` } },
  { match: ['javascript'], logo: { url: `${DEVICON_BASE}/javascript/javascript-original.svg` } },
  { match: ['node.js', 'nodejs'], logo: { url: `${DEVICON_BASE}/nodejs/nodejs-original.svg` } },
  { match: ['express'], logo: { url: `${DEVICON_BASE}/express/express-original.svg`, invertInDark: true } },
  { match: ['postgresql', 'postgres'], logo: { url: `${DEVICON_BASE}/postgresql/postgresql-original.svg` } },
  { match: ['sqlite'], logo: { url: `${DEVICON_BASE}/sqlite/sqlite-original.svg` } },
  { match: ['mongodb', 'mongo'], logo: { url: `${DEVICON_BASE}/mongodb/mongodb-original.svg` } },
  { match: ['mysql'], logo: { url: `${DEVICON_BASE}/mysql/mysql-original.svg` } },
  { match: ['redis'], logo: { url: `${DEVICON_BASE}/redis/redis-original.svg` } },
  { match: ['sql'], logo: { url: `${DEVICON_BASE}/azuresqldatabase/azuresqldatabase-original.svg` } },
  { match: ['github'], logo: { url: `${DEVICON_BASE}/github/github-original.svg`, invertInDark: true } },
  { match: ['git'], logo: { url: `${DEVICON_BASE}/git/git-original.svg` } },
  { match: ['docker'], logo: { url: `${DEVICON_BASE}/docker/docker-original.svg` } },
  { match: ['linux'], logo: { url: `${DEVICON_BASE}/linux/linux-original.svg` } },
  { match: ['vs code', 'vscode'], logo: { url: `${DEVICON_BASE}/vscode/vscode-original.svg` } },
  { match: ['firebase'], logo: { url: `${DEVICON_BASE}/firebase/firebase-original.svg` } },
  { match: ['supabase'], logo: { url: `${DEVICON_BASE}/supabase/supabase-original.svg` } },
  { match: ['vercel'], logo: { url: `${DEVICON_BASE}/vercel/vercel-original.svg`, invertInDark: true } },
  { match: ['postman'], logo: { url: `${DEVICON_BASE}/postman/postman-original.svg` } },
  { match: ['figma'], logo: { url: `${DEVICON_BASE}/figma/figma-original.svg` } },
  { match: ['graphql'], logo: { url: `${DEVICON_BASE}/graphql/graphql-plain.svg` } },
  { match: ['numpy'], logo: { url: `${DEVICON_BASE}/numpy/numpy-original.svg` } },
  { match: ['pandas'], logo: { url: `${DEVICON_BASE}/pandas/pandas-original.svg` } },
  { match: ['c++', 'cpp'], logo: { url: `${DEVICON_BASE}/cplusplus/cplusplus-original.svg` } },
  { match: ['java'], logo: { url: `${DEVICON_BASE}/java/java-original.svg` } },
  { match: ['aws'], logo: { url: `${DEVICON_BASE}/amazonwebservices/amazonwebservices-plain-wordmark.svg`, invertInDark: true } },
];

const getSkillLogo = (name: string): SkillLogoInfo | null => {
  const lower = name.toLowerCase();
  for (const entry of SKILL_LOGO_MAP) {
    if (entry.match.some((m) => lower.includes(m))) {
      // Avoid matching "java" inside "javascript" or "git" inside "github" (ordered above)
      return entry.logo;
    }
  }
  return null;
};

const getFallbackIcon = (name: string, category: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('responsive')) return MonitorSmartphone;
  if (lower.includes('rest') || lower.includes('api')) return Webhook;
  switch (category) {
    case 'Frontend':
      return Layout;
    case 'Backend':
      return Server;
    case 'Database':
      return Database;
    case 'Languages':
      return Code2;
    case 'DevOps & Tools':
      return Wrench;
    default:
      return Layers;
  }
};

export const Skills: React.FC<SkillsProps> = ({ skills, projects: propProjects }) => {
  const publishedSkills = useMemo(
    () => skills.filter((s) => s.status === 'published'),
    [skills]
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});
  const [fetchedProjects, setFetchedProjects] = useState<Project[]>(
    (propProjects ?? defaultProjects).filter((p) => p.status === 'published')
  );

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
      data-testid="skills-section"
      className="py-10 sm:py-14 bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div>
            <div className="mb-1.5">
              <span className="eyebrow-label">My skills</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
              Technologies I <span className="text-[var(--accent)]">work with.</span>
            </AnimatedSectionTitle>
          </div>

          {/* Category Filter Pills (Horizontal scroll on mobile) */}
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#141416] rounded-full border border-[var(--border)] shadow-sm overflow-x-auto max-w-full">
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
                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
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
          <div className="text-center py-8 rounded-2xl border border-[var(--border)] bg-white dark:bg-[#141416] text-sm text-[var(--text-secondary)]">
            Nothing here yet
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredSkills.map((skill) => {
              const logo = getSkillLogo(skill.name);
              const showImage = Boolean(logo && !failedLogos[skill.id]);
              const FallbackIcon = getFallbackIcon(skill.name, skill.category);
              const proofProjects = getProofProjects(skill.name);
              const primaryProof = proofProjects[0];

              return (
                <div
                  key={skill.id}
                  data-testid={`skill-card-${skill.id}`}
                  className="card-soft glow-card px-3 py-2.5 bg-white dark:bg-[#141416] border border-[var(--border)] flex items-center gap-2.5 min-w-0 group"
                >
                  {/* Skill Logo Tile */}
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-alt)] border border-[var(--border-soft)] flex items-center justify-center shrink-0 p-1.5 overflow-hidden">
                    {showImage && logo ? (
                      <img
                        src={logo.url}
                        alt={`${skill.name} logo`}
                        loading="lazy"
                        onError={() =>
                          setFailedLogos((prev) => ({ ...prev, [skill.id]: true }))
                        }
                        className={`w-full h-full object-contain ${
                          logo.invertInDark ? 'dark:invert' : ''
                        }`}
                      />
                    ) : (
                      <FallbackIcon
                        size={16}
                        strokeWidth={2}
                        className="text-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Skill Name & Category (compact, no percentages or dots) */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-heading font-semibold text-xs sm:text-[13px] text-[var(--text)] truncate"
                        title={skill.name}
                      >
                        {skill.name}
                      </span>
                      {primaryProof && (
                        <Link
                          to={`/projects/${primaryProof.slug || primaryProof.id}`}
                          data-testid={`skill-proof-${skill.id}-${primaryProof.id}`}
                          className="shrink-0 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                          title={`Used in: ${proofProjects
                            .map((p) => p.title.split(':')[0])
                            .join(', ')}`}
                          aria-label={`View ${primaryProof.title} case study`}
                        >
                          <ArrowUpRight size={12} />
                        </Link>
                      )}
                    </div>
                    <span className="block text-[10px] font-mono text-[var(--text-muted)] truncate mt-0.5">
                      {skill.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
