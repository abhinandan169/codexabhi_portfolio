import React from 'react';
import { Education } from '../../types';
import { GraduationCap } from 'lucide-react';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface EducationProps {
  education: Education[];
}

export const EducationSection: React.FC<EducationProps> = ({ education }) => {
  const published = [...education]
    .filter((e) => e.status === 'published')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section
      id="education"
      data-testid="education-section"
      className="section-y bg-[#FAFAFA] dark:bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="mb-2">
            <span className="eyebrow-label">Education</span>
          </div>
          <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
            Academic <span className="text-[var(--accent)]">background.</span>
          </AnimatedSectionTitle>
        </div>

        {published.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-[var(--border)] bg-white dark:bg-[#141416] text-sm text-[var(--text-secondary)]">
            No education entries yet.
          </div>
        ) : (
          <div className="relative">
            {/* Thin 1px vertical timeline line on the left (hidden on phones) */}
            <div
              className="hidden sm:block absolute left-6 top-6 bottom-6 w-px bg-[var(--border)]"
              aria-hidden="true"
            />

            <div className="space-y-6">
              {published.map((item) => {
                const schoolLine = [
                  item.college || item.institution,
                  item.university,
                ]
                  .filter(Boolean)
                  .join(' · ');

                const yearLabel = item.year || item.period || '';
                const gradeLabel = item.gradeValue
                  ? item.gradeType === 'Percentage'
                    ? `Percentage: ${item.gradeValue.replace(/%$/, '')}%`
                    : item.gradeType === 'CGPA'
                    ? `CGPA: ${item.gradeValue}`
                    : item.gradeValue
                  : '';

                return (
                  <div
                    key={item.id}
                    data-testid={`education-card-${item.id}`}
                    className="relative flex items-start gap-6"
                  >
                    {/* 48px rounded-2xl accent square (hidden on phones) */}
                    <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[var(--accent)] text-white items-center justify-center shrink-0 shadow-sm z-10">
                      <GraduationCap size={22} />
                    </div>

                    {/* Full-width card-soft stacked vertically */}
                    <div className="flex-1 card-soft glow-card p-6 bg-white dark:bg-[#141416] border border-[var(--border)] transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-xl text-[var(--text)]">
                            {item.degree}
                          </h3>
                          {schoolLine && (
                            <p className="text-sm text-[var(--text-secondary)] mt-1">
                              {schoolLine}
                            </p>
                          )}
                        </div>

                        {(yearLabel || gradeLabel) && (
                          <div className="shrink-0 flex flex-col sm:items-end gap-1">
                            {yearLabel && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--accent-light)] text-[var(--accent)] w-fit">
                                {yearLabel}
                              </span>
                            )}
                            {gradeLabel && (
                              <span className="text-xs font-mono text-[var(--text-muted)] font-medium">
                                {gradeLabel}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {item.description && item.description.trim() !== '' && (
                        <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
