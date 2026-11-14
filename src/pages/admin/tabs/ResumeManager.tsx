import React, { useState } from 'react';
import { Profile, AnalyticsData } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Download, Save, Plus, X, Loader2 } from 'lucide-react';
import { FileUploadField } from '../../../components/admin/FileUploadField';

interface ResumeManagerProps {
  profile: Profile;
  analytics: AnalyticsData;
  onUpdate: (updated: Profile) => void;
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ResumeManager: React.FC<ResumeManagerProps> = ({
  profile,
  analytics,
  onUpdate,
}) => {
  const [resumeUrl, setResumeUrl] = useState(
    profile.resume_url && profile.resume_url !== '#resume' ? profile.resume_url : ''
  );
  const [previewImage, setPreviewImage] = useState(profile.resume_preview_image || '');
  const [downloadFileName, setDownloadFileName] = useState(
    profile.resume_file_name || 'Abhinandan_Kumar_Resume.pdf'
  );
  const [chips, setChips] = useState<string[]>(
    profile.resume_chips ?? ['Skills', 'Projects', 'Education', 'Certificates']
  );
  const [showChips, setShowChips] = useState<boolean>(profile.show_resume_chips !== false);
  const [newChip, setNewChip] = useState('');

  const [fileType, setFileType] = useState(profile.resume_file_type || '');
  const [fileSize, setFileSize] = useState(profile.resume_file_size || '');
  const [updatedAt, setUpdatedAt] = useState(profile.resume_updated_at || '');

  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleAddChip = () => {
    if (!newChip.trim()) return;
    setChips([...chips, newChip.trim()]);
    setNewChip('');
    setIsSaved(false);
  };

  const handleRemoveChip = (idx: number) => {
    setChips(chips.filter((_, i) => i !== idx));
    setIsSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const trimmedUrl = resumeUrl.trim();
      const updated = await api.updateResume({
        ...profile,
        resume_url: trimmedUrl,
        resume_preview_image: previewImage.trim(),
        resume_file_name: downloadFileName.trim() || 'Abhinandan_Kumar_Resume.pdf',
        resume_chips: chips,
        show_resume_chips: showChips,
        resume_file_type: trimmedUrl ? fileType.trim() || 'PDF' : '',
        resume_file_size: trimmedUrl ? fileSize.trim() : '',
        resume_updated_at: trimmedUrl ? updatedAt.trim() || formatTodayDate() : '',
      });
      onUpdate(updated);
      setIsSaved(true);
      toast.success('Resume settings saved to Supabase!');
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save resume settings.');
    } finally {
      setSaving(false);
    }
  };

  const metaPreview = [
    fileType || (resumeUrl ? 'PDF' : ''),
    fileSize,
    updatedAt ? `Updated ${updatedAt}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Resume Settings
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Upload your PDF resume to Supabase Storage, add a preview image, and configure the download filename.
          </p>
        </div>

        <button
          onClick={() => void handleSave()}
          disabled={saving}
          data-testid="save-resume-btn"
          className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* PDF Upload & URL */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <FileUploadField
              label="Resume PDF"
              helperText="Upload a .pdf up to 10 MB. Leave empty to show 'Resume Coming Soon' on the public page. Remember to click Save Changes."
              value={resumeUrl}
              folder="resume"
              kind="pdf"
              previewShape="document"
              onUploaded={(url, meta) => {
                setResumeUrl(url);
                if (meta) {
                  setFileType('PDF');
                  setFileSize(meta.fileSizeLabel);
                  setUpdatedAt(formatTodayDate());
                } else if (!url) {
                  setFileType('');
                  setFileSize('');
                  setUpdatedAt('');
                } else {
                  if (!fileType) setFileType('PDF');
                  if (!updatedAt) setUpdatedAt(formatTodayDate());
                }
                setIsSaved(false);
              }}
            />

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1.5">
                Download Filename
              </label>
              <input
                type="text"
                value={downloadFileName}
                onChange={(e) => {
                  setDownloadFileName(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="Abhinandan_Kumar_Resume.pdf"
                className="input-x text-xs font-mono"
              />
            </div>

            {resumeUrl && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">File Info Line:</span>
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {metaPreview || 'PDF'}
                </span>
              </div>
            )}
          </div>

          {/* "What's inside" Chips */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-heading font-bold text-base text-[var(--text)]">
                  &quot;What&apos;s inside&quot; Chips
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Small topic chips shown above the buttons. Toggle off to hide them.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showChips}
                  onChange={(e) => {
                    setShowChips(e.target.checked);
                    setIsSaved(false);
                  }}
                  className="w-4 h-4 accent-[var(--accent)] rounded"
                />
                <span>Show chips</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {chips.map((chip, idx) => (
                <span
                  key={`${chip}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text)]"
                >
                  <span>{chip}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChip(idx)}
                    aria-label={`Remove ${chip}`}
                    className="text-[var(--text-muted)] hover:text-rose-600"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                placeholder="e.g. Achievements"
                value={newChip}
                onChange={(e) => setNewChip(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddChip())}
                className="input-x text-sm"
              />
              <button
                type="button"
                onClick={handleAddChip}
                className="btn-secondary text-xs !py-2 !px-4 shrink-0 flex items-center gap-1"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Separate Preview Image Upload & URL */}
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
            <FileUploadField
              label="Preview Image (Optional)"
              helperText="Upload a PNG/JPG snapshot of page 1. If left empty, a clean miniature resume card is shown."
              value={previewImage}
              folder="resume/previews"
              kind="image"
              previewShape="square"
              onUploaded={(url) => {
                setPreviewImage(url);
                setIsSaved(false);
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] text-center">
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-light)] text-[var(--accent-text)] mx-auto flex items-center justify-center mb-3">
              <Download size={24} />
            </div>
            <div className="text-3xl font-extrabold font-mono text-[var(--text)]">
              {analytics.resumeDownloads}
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider mt-1">
              Total Downloads
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-2">
              Times visitors clicked Download on your resume.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
