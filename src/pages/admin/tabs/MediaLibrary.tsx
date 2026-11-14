import React, { useRef, useState } from 'react';
import { MediaItem } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Upload, Trash2, Copy, Check, Plus, Loader2, FileText } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { uploadPortfolioFile, withCacheBust } from '../../../lib/storage';

interface MediaLibraryProps {
  media: MediaItem[];
  onUpdate: (updated: MediaItem[]) => void;
}

export const MediaLibrary: React.FC<MediaLibraryProps> = ({ media, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);

  const handleCopyUrl = (item: MediaItem) => {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    toast.success('Asset URL copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUploadFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadPortfolioFile(file, 'media', { kind: 'any' });
      const updated = await api.uploadMedia(
        uploaded.fileName,
        uploaded.publicUrl,
        uploaded.fileSizeLabel,
        uploaded.storagePath
      );
      onUpdate(updated);
      toast.success(`"${uploaded.fileName}" uploaded to Supabase Storage!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload asset.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddMediaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setSavingUrl(true);
    try {
      const name = nameInput.trim() || `asset_${Date.now()}`;
      const updated = await api.uploadMedia(name, urlInput.trim(), 'External');
      onUpdate(updated);
      setUrlInput('');
      setNameInput('');
      toast.success('Asset added to media library!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save media record.');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteMedia(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Asset deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete asset.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Media &amp; Asset Library
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Upload images, PDFs, or preview videos to Supabase Storage (&quot;portfolio-media&quot;) and copy public URLs.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,video/mp4,video/webm"
            className="hidden"
            onChange={(e) => handleUploadFile(e.target.files?.[0] || null)}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            <span>{uploading ? 'Uploading...' : 'Upload File to Storage'}</span>
          </button>
        </div>
      </div>

      {/* Add External Media Bar */}
      <div className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)]">
        <h3 className="font-heading font-bold text-sm text-[var(--text)] mb-3">
          Save External Asset URL (Optional)
        </h3>
        <form onSubmit={handleAddMediaUrl} className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            required
            placeholder="https://..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="input-x text-xs flex-1 font-mono"
          />
          <input
            type="text"
            placeholder="Asset label (optional)"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="input-x text-xs sm:w-48"
          />
          <button
            type="submit"
            disabled={savingUrl}
            className="btn-secondary text-xs !py-2 !px-4 shrink-0 flex items-center gap-1.5"
          >
            {savingUrl ? <Loader2 size={14} className="animate-spin" /> : <Plus size={15} />}
            <span>Add URL</span>
          </button>
        </form>
      </div>

      {/* Media Grid */}
      {media.length === 0 ? (
        <div className="card-soft p-12 text-center bg-white dark:bg-[#141416] border border-[var(--border)] text-sm text-[var(--text-secondary)]">
          No assets in the media library yet. Click &quot;Upload File to Storage&quot; above to add images, GIFs, or PDFs.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {media.map((item) => {
            const isPdf = item.url.toLowerCase().includes('.pdf');
            const isVideo = /\.(mp4|webm)(\?|$)/i.test(item.url);
            const displayUrl = withCacheBust(item.url);

            return (
              <div
                key={item.id}
                className="card-soft overflow-hidden bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between group hover:border-[var(--accent)] transition-all"
              >
                <div>
                  <div className="aspect-[16/10] bg-[var(--bg-alt)] border-b border-[var(--border)] overflow-hidden relative flex items-center justify-center">
                    {isPdf ? (
                      <div className="flex flex-col items-center gap-1 text-[var(--accent)]">
                        <FileText size={28} />
                        <span className="text-[11px] font-mono uppercase">PDF Document</span>
                      </div>
                    ) : isVideo ? (
                      <video
                        src={displayUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={displayUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <h4
                      className="font-heading font-bold text-xs text-[var(--text)] truncate mb-1"
                      title={item.name}
                    >
                      {item.name}
                    </h4>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                      <span>{item.size}</span>
                      <span>{new Date(item.uploaded_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-3 flex items-center justify-between border-t border-[var(--border-soft)]">
                  <button
                    onClick={() => handleCopyUrl(item)}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline flex items-center gap-1"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setDeleteTargetId(item.id)}
                    className="p-1 text-[var(--text-muted)] hover:text-rose-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Asset"
        message="Are you sure you want to remove this file from Supabase Storage and the library?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
