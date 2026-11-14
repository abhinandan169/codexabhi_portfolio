import React, { useState } from 'react';
import { SectionVisibility } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Save, Loader2 } from 'lucide-react';

interface SectionVisibilityManagerProps {
  sections: SectionVisibility;
  onUpdate: (updated: SectionVisibility) => void;
}

export const SectionVisibilityManager: React.FC<SectionVisibilityManagerProps> = ({
  sections,
  onUpdate,
}) => {
  const [prevSections, setPrevSections] = useState<SectionVisibility>(sections);
  const [current, setCurrent] = useState<SectionVisibility>(sections);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  if (prevSections !== sections) {
    setPrevSections(sections);
    setCurrent(sections);
  }

  const sectionLabels: { key: keyof SectionVisibility; label: string; desc: string }[] = [
    { key: 'hero', label: 'Hero Header Section', desc: 'Title, typing animation line, CTA buttons, and profile photo.' },
    { key: 'about', label: 'About My Journey Section', desc: 'Detailed biography and 4 engineering discipline cards.' },
    { key: 'counters', label: 'Animated Achievement Counters', desc: '6 live-animated metric numbers.' },
    { key: 'skills', label: 'Technical Mastery (Skills)', desc: 'Progress bars categorized by stack.' },
    { key: 'projects', label: 'Featured Portfolio & Projects', desc: 'Featured hero card and project grid.' },
    { key: 'blog', label: 'Engineering Blog & Notes', desc: 'Latest articles and technical writeups showcase on homepage.' },
    { key: 'tech_stack', label: 'Production Tech Stack Grid', desc: 'Grid of technologies and framework badges.' },
    { key: 'coding_profiles', label: 'Coding & Competitive Profiles', desc: 'LeetCode, GitHub, HackerRank, and Codeforces cards.' },
    { key: 'github_activity', label: 'GitHub Activity Heatmap', desc: 'Contribution calendar, repo count, and language share.' },
    { key: 'experience', label: 'Work History & Experience', desc: 'Career timeline with corporate achievements.' },
    { key: 'journey', label: 'Academic & Career Journey', desc: 'Unified chronological milestone timeline.' },
    { key: 'certificates', label: 'Verified Industry Certificates', desc: '3-column card grid with credential links.' },
    { key: 'education', label: 'Formal University Education', desc: 'Degrees and academic honors.' },
    { key: 'testimonials', label: 'Peer & Client Testimonials', desc: 'Interactive carousel with quotes and ratings.' },
    { key: 'resume', label: 'Resume & Curriculum Vitae', desc: 'ATS preview sheet and download actions.' },
    { key: 'hire_me', label: 'Dark Call-to-Action Banner', desc: 'Full-width hire banner with prompt action.' },
    { key: 'contact', label: 'Contact & Inbound Form', desc: 'Form saving directly into admin messages inbox.' },
    { key: 'floating_action', label: 'Floating Dock & WhatsApp Button', desc: 'Bottom-left expandable social dock.' },
    { key: 'live_info', label: 'Floating Live Info Card', desc: 'Real-time online status and visitor numbers.' },
  ];

  const handleToggle = (key: keyof SectionVisibility) => {
    const updated = { ...current, [key]: !current[key] };
    setCurrent(updated);
    setIsSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateSectionVisibility(current);
      onUpdate(updated);
      setIsSaved(true);
      toast.success('Section visibility configuration saved!');
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save visibility settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Public Section Visibility
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Toggle which components appear on the public portfolio. Hidden sections remain in CMS.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          data-testid="save-visibility-btn"
          className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-1.5"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save Visibility Rules'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectionLabels.map((sec) => {
          const isVisible = current[sec.key];
          return (
            <div
              key={sec.key}
              onClick={() => handleToggle(sec.key)}
              className={`card-soft p-5 bg-white dark:bg-[#141416] border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                isVisible
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent-light)]'
                  : 'border-[var(--border)] opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-heading font-bold text-sm text-[var(--text)]">
                    {sec.label}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      isVisible
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {isVisible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{sec.desc}</p>
              </div>

              <div className="shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={() => handleToggle(sec.key)}
                  className="w-5 h-5 accent-[var(--accent)] rounded cursor-pointer"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
