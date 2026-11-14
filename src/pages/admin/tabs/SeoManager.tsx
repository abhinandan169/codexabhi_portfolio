import React, { useState } from 'react';
import { SeoSettings } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Search, Loader2, Save } from 'lucide-react';
import { FileUploadField } from '../../../components/admin/FileUploadField';

interface SeoManagerProps {
  seo: SeoSettings;
  onUpdate: (updated: SeoSettings) => void;
}

export const SeoManager: React.FC<SeoManagerProps> = ({ seo, onUpdate }) => {
  const [prevSeo, setPrevSeo] = useState<SeoSettings>(seo);
  const [current, setCurrent] = useState<SeoSettings>(seo);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  if (prevSeo !== seo) {
    setPrevSeo(seo);
    setCurrent(seo);
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateSeo(current);
      onUpdate(updated);
      setIsSaved(true);
      toast.success('SEO & OpenGraph metadata saved!');
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            SEO &amp; OpenGraph Social Sharing
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Configure Google search snippets, social card previews for LinkedIn/Twitter, and canonical links.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          data-testid="save-seo-btn"
          className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-1.5"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save SEO Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Search Engine Metadata</h3>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Page Title Tag (&lt;title&gt;)
              </label>
              <input
                type="text"
                value={current.title}
                onChange={(e) => setCurrent({ ...current, title: e.target.value })}
                className="input-x text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Meta Description Tag
              </label>
              <textarea
                rows={3}
                value={current.metaDescription}
                onChange={(e) => setCurrent({ ...current, metaDescription: e.target.value })}
                className="input-x text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  OpenGraph Title
                </label>
                <input
                  type="text"
                  value={current.ogTitle}
                  onChange={(e) => setCurrent({ ...current, ogTitle: e.target.value })}
                  className="input-x text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Keywords (comma separated)
                </label>
                <input
                  type="text"
                  value={current.keywords}
                  onChange={(e) => setCurrent({ ...current, keywords: e.target.value })}
                  className="input-x text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                OpenGraph Description
              </label>
              <textarea
                rows={2}
                value={current.ogDescription}
                onChange={(e) => setCurrent({ ...current, ogDescription: e.target.value })}
                className="input-x text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Canonical URL
              </label>
              <input
                type="text"
                value={current.canonicalUrl}
                onChange={(e) => setCurrent({ ...current, canonicalUrl: e.target.value })}
                className="input-x text-sm font-mono"
              />
            </div>

            <FileUploadField
              label="Site Favicon / Share Icon (Optional)"
              helperText="Upload PNG/SVG favicon to Supabase Storage (folder: seo)."
              value={current.faviconUrl || ''}
              folder="seo"
              kind="image"
              previewShape="square"
              onUploaded={(url) => setCurrent({ ...current, faviconUrl: url })}
            />
          </div>
        </div>

        {/* Live Search Snippet Preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
            <h3 className="font-heading font-bold text-base text-[var(--text)] mb-3 flex items-center gap-2">
              <Search size={16} className="text-[var(--accent)]" />
              <span>Google Search Preview</span>
            </h3>

            <div className="p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border-soft)] space-y-1">
              <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 block truncate">
                {current.canonicalUrl}
              </span>
              <h4 className="text-base font-semibold text-blue-700 dark:text-blue-400 hover:underline line-clamp-1 cursor-pointer">
                {current.title}
              </h4>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                {current.metaDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
