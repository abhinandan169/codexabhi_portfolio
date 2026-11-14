import React from 'react';
import { Experience, Education } from '../../types';
import { GraduationCap, Briefcase } from 'lucide-react';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface JourneyProps {
  experience: Experience[];
  education: Education[];
}

export const Journey: React.FC<JourneyProps> = ({ experience, education }) => {
  const milestones = [
    ...experience
      .filter((e) => e.status === 'published')
      .map((e) => ({
        id: `exp-${e.id}`,
        type: 'work' as const,
        title: e.role,
        subtitle: e.company,
        period:
          e.startDate || e.endDate
            ? `${e.startDate || ''}${e.startDate ? ' — ' : ''}${
                e.currentlyWorking ? 'Present' : e.endDate || ''
              }`
            : e.period || '',
        desc: e.description,
      })),
    ...education
      .filter((ed) => ed.status === 'published')
      .map((ed) => {
        const gradeText = ed.gradeValue
          ? ed.gradeType === 'Percentage'
            ? `Percentage: ${ed.gradeValue.replace(/%$/, '')}%`
            : ed.gradeType === 'CGPA'
            ? `CGPA: ${ed.gradeValue}`
            : ed.gradeValue
          : ed.grade || '';
        return {
          id: `edu-${ed.id}`,
          type: 'education' as const,
          title: ed.degree,
          subtitle: [ed.college || ed.institution, ed.university].filter(Boolean).join(' · '),
          period: ed.year || ed.period || '',
          desc: [gradeText, ed.description].filter(Boolean).join(' · '),
        };
      }),
  ];

  if (milestones.length === 0) return null;

  return (
    <section data-testid="journey-section" className="section-y bg-[var(--bg-alt)] border-y border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="mb-2">
            <span className="eyebrow-label">My Timeline</span>
          </div>
          <AnimatedSectionTitle className="font-heading text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
            School &amp; work <span className="text-[var(--accent)]">steps.</span>
          </AnimatedSectionTitle>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            A quick view of my college studies and coding work over time.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {milestones.map((m) => (
            <div
              key={m.id}
              className="card-soft glow-card p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex items-start gap-4 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-1">
                {m.type === 'work' ? <Briefcase size={18} /> : <GraduationCap size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                  <h3 className="font-heading font-bold text-base text-[var(--text)] truncate">{m.title}</h3>
                  <span className="text-xs font-mono text-[var(--accent)] shrink-0 font-semibold">{m.period}</span>
                </div>
                <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2">{m.subtitle}</div>
                {m.desc && (
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
