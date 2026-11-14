import React, { useState } from 'react';
import { Profile } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Code2, Loader2 } from 'lucide-react';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface ProfileHeroManagerProps {
  initialProfile: Profile;
  onUpdate: (updated: Profile) => void;
}

export const ProfileHeroManager: React.FC<ProfileHeroManagerProps> = ({
  initialProfile,
  onUpdate,
}) => {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [newTypingText, setNewTypingText] = useState('');
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (field: keyof Profile, value: unknown) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.updateProfile(profile);
      setProfile(res);
      onUpdate(res);
      setIsSaved(true);
      toast.success('Profile saved to database!');
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTypingText = () => {
    if (!newTypingText.trim()) return;
    handleChange('typing_texts', [...profile.typing_texts, newTypingText.trim()]);
    setNewTypingText('');
  };

  const handleRemoveTypingText = (idx: number) => {
    handleChange(
      'typing_texts',
      profile.typing_texts.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Profile &amp; Hero
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Edit your name, role, intro text, typing lines, photo, and contact details.
          </p>
        </div>

        <button
          onClick={() => void handleSave()}
          disabled={saving}
          data-testid="profile-save-btn"
          className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Basic Info</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  Your Name *
                </label>
                <input
                  type="text"
                  data-testid="profile-input-name"
                  value={profile.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="input-x"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  Title / Role *
                </label>
                <input
                  type="text"
                  data-testid="profile-input-role"
                  value={profile.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  className="input-x"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Hero Intro Paragraph
              </label>
              <textarea
                rows={3}
                data-testid="profile-input-intro"
                value={profile.intro}
                onChange={(e) => handleChange('intro', e.target.value)}
                className="input-x resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                Footer Short Bio
              </label>
              <input
                type="text"
                value={profile.footer_tagline || ''}
                onChange={(e) => handleChange('footer_tagline', e.target.value)}
                placeholder="BCA student & aspiring Software Engineer building clean Python and web projects."
                className="input-x"
              />
            </div>
          </div>

          {/* Typing Line Strings */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
            <h3 className="font-heading font-bold text-base text-[var(--text)] mb-1">
              Hero Typing Words
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              Shows one by one after &quot;I&apos;m a...&quot; at the top of the page.
            </p>

            <div className="space-y-2 mb-4">
              {profile.typing_texts.map((text, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]"
                >
                  <span className="text-sm font-semibold text-[var(--text)]">{text}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTypingText(idx)}
                    className="text-[var(--text-muted)] hover:text-rose-600 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Python Developer"
                value={newTypingText}
                onChange={(e) => setNewTypingText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTypingText())}
                className="input-x text-sm"
              />
              <button
                type="button"
                onClick={handleAddTypingText}
                className="btn-secondary text-xs !py-2 !px-4 shrink-0 flex items-center gap-1.5"
              >
                <Plus size={16} />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Contact & Location Info */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Contact &amp; Links (leave blank to hide)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="your@email.com"
                  className="input-x"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="Optional"
                  className="input-x"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="India"
                  className="input-x"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
                  GitHub Username
                </label>
                <input
                  type="text"
                  value={profile.github_username || ''}
                  onChange={(e) => handleChange('github_username', e.target.value)}
                  placeholder="abhinandan169"
                  className="input-x font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <div className="w-32 h-32 rounded-full mx-auto overflow-hidden ring-4 ring-[var(--accent-light)] relative flex items-center justify-center bg-[var(--accent)] text-white">
              {profile.photo ? (
                <img
                  src={withCacheBust(profile.photo)}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Code2 size={40} className="stroke-[2]" style={{ color: 'var(--accent-fg, #FFFFFF)' }} />
              )}
            </div>

            <FileUploadField
              label="Profile Photo"
              helperText="PNG, JPG or WebP up to 5 MB. Remember to click Save Changes."
              value={profile.photo}
              folder="profile"
              kind="image"
              previewShape="circle"
              onUploaded={(url) => handleChange('photo', url)}
            />

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">
                Show &quot;Available for Hire&quot; badge
              </span>
              <input
                type="checkbox"
                checked={profile.available_for_hire}
                onChange={(e) => handleChange('available_for_hire', e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>
          </div>

          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Quick Numbers</h3>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Years Coding
              </label>
              <input
                type="text"
                value={profile.years_coding}
                onChange={(e) => handleChange('years_coding', e.target.value)}
                className="input-x text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Projects Built
              </label>
              <input
                type="text"
                value={profile.projects_completed}
                onChange={(e) => handleChange('projects_completed', e.target.value)}
                className="input-x text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Problems Solved
              </label>
              <input
                type="text"
                value={profile.dsa_problems}
                onChange={(e) => handleChange('dsa_problems', e.target.value)}
                className="input-x text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
