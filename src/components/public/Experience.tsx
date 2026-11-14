import React from 'react';
import { Experience } from '../../types';
import { Briefcase, MapPin } from 'lucide-react';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface ExperienceProps {
  experience: Experience[];
}

export const ExperienceSection: React.FC<ExperienceProps> = ({ experience }) => {
  const published = [...experience]
    .filter((e) => e.status === 'published')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // Hide the entire section when there are no published entries
  if (published.length === 0) {
    return null;
  }

  return (
    <section id="experience" data-testid="experience-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="mb-2">
            <span className="eyebrow-label">Experience</span>
          </div>
          <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
            Where I&apos;ve <span className="text-[var(--accent)]">worked.</span>
          </AnimatedSectionTitle>
        </div>

        <div className="relative">
          {/* Thin 1px vertical timeline line on the left (hidden on phones) */}
          <div
            className="hidden sm:block absolute left-6 top-6 bottom-6 w-px bg-[var(--border)]"
            aria-hidden="true"
          />

          <div className="space-y-6">
            {published.map((exp) => {
              const dateRange =
                exp.startDate || exp.endDate
                  ? `${exp.startDate || ''}${
                      exp.startDate ? ' — ' : ''
                    }${exp.currentlyWorking ? 'Present' : exp.endDate || ''}`
                  : exp.period || '';

              const techList = Array.isArray(exp.technologies) ? exp.technologies : [];

              return (
                <div
                  key={exp.id}
                  data-testid={`experience-card-${exp.id}`}
                  className="relative flex items-start gap-6"
                >
                  {/* 48px rounded-2xl accent square / company logo (hidden on phones) */}
                  <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[var(--accent)] text-white items-center justify-center shrink-0 shadow-sm z-10 overflow-hidden">
                    {exp.companyLogo ? (
                      <img
                        src={withCacheBust(exp.companyLogo)}
                        alt={exp.company}
                        loading="lazy"
                        className="w-full h-full object-cover bg-white"
                      />
                    ) : (
                      <Briefcase size={22} />
                    )}
                  </div>

                  {/* Full-width card-soft */}
                  <div className="flex-1 card-soft glow-card p-6 bg-white dark:bg-[#141416] border border-[var(--border)] transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-xl text-[var(--text)]">
                          {exp.role}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-[var(--text-secondary)] mt-1">
                          {exp.company && <span>{exp.company}</span>}
                          {exp.employmentType && (
                            <>
                              <span>·</span>
                              <span>{exp.employmentType}</span>
                            </>
                          )}
                          {exp.location && (
                            <>
                              {(exp.company || exp.employmentType) && <span>·</span>}
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={13} className="text-[var(--accent)] shrink-0" />
                                <span>{exp.location}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {dateRange && (
                        <span className="shrink-0 inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--accent-light)] text-[var(--accent)] w-fit">
                          {dateRange}
                        </span>
                      )}
                    </div>

                    {exp.description && (
                      <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
                        {exp.description}
                      </p>
                    )}

                    {techList.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {techList.map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-mono px-2.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
