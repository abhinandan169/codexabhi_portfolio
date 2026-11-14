import React, { useRef, useState } from 'react';
import { Trash2, FileText, Image as ImageIcon, Film, Loader2, ExternalLink, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  uploadPortfolioFile,
  UploadKind,
  UploadResult,
  withCacheBust,
} from '../../lib/storage';

interface FileUploadFieldProps {
  label: string;
  helperText?: string;
  value: string;
  folder: string;
  kind?: UploadKind;
  accept?: string;
  allowManualUrl?: boolean;
  previewShape?: 'square' | 'circle' | 'landscape' | 'document';
  onUploaded: (url: string, meta?: UploadResult) => void;
  onCleared?: () => void;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  helperText,
  value,
  folder,
  kind = 'image',
  accept,
  allowManualUrl = true,
  previewShape = 'landscape',
  onUploaded,
  onCleared,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const defaultAccept =
    kind === 'image'
      ? 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml'
      : kind === 'pdf'
      ? '.pdf,application/pdf'
      : kind === 'video'
      ? 'video/mp4,video/webm,image/gif'
      : '*/*';

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setUploading(true);
    setProgress(5);
    try {
      const result = await uploadPortfolioFile(file, folder, {
        kind,
        previousUrl: value,
        onProgress: setProgress,
      });
      // Save only the clean public URL in the database (display layer applies cache-busting on render)
      onUploaded(result.publicUrl, result);
      toast.success(`${file.name} uploaded to Supabase Storage!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'File upload failed.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 500);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleRemove = () => {
    setErrorMsg(null);
    onUploaded('');
    onCleared?.();
    toast.success('File cleared. Click Save to apply changes.');
  };

  const displayUrl = withCacheBust(value);
  const isPdf = kind === 'pdf' || (value && value.toLowerCase().includes('.pdf'));
  const isVideo = kind === 'video' && value && /\.(mp4|webm)(\?|$)/i.test(value);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
          >
            <Trash2 size={12} />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Preview + Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border border-dashed p-4 transition-all ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent-light)]'
            : 'border-[var(--border)] bg-[var(--bg-alt)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Preview Box */}
          {value && (
            <div className="shrink-0">
              {isPdf ? (
                <div className="w-16 h-20 rounded-xl bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col items-center justify-center p-2 text-center shadow-xs">
                  <FileText size={22} className="text-[var(--accent)] mb-1" />
                  <span className="text-[9px] font-mono uppercase text-[var(--text-muted)]">PDF</span>
                </div>
              ) : isVideo ? (
                <video
                  src={displayUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-28 h-18 rounded-xl object-cover border border-[var(--border)] bg-black"
                />
              ) : (
                <img
                  src={displayUrl}
                  alt={label}
                  referrerPolicy="no-referrer"
                  className={
                    previewShape === 'circle'
                      ? 'w-16 h-16 rounded-full object-cover border border-[var(--border)] shadow-xs bg-white dark:bg-[#141416]'
                      : previewShape === 'square'
                      ? 'w-16 h-16 rounded-xl object-cover border border-[var(--border)] shadow-xs bg-white dark:bg-[#141416]'
                      : 'w-28 h-18 rounded-xl object-cover border border-[var(--border)] shadow-xs bg-white dark:bg-[#141416]'
                  }
                />
              )}
            </div>
          )}

          {/* Controls */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="btn-secondary text-xs !py-2 !px-3.5 inline-flex items-center gap-1.5"
              >
                {uploading ? (
                  <Loader2 size={14} className="animate-spin text-[var(--accent)]" />
                ) : kind === 'pdf' ? (
                  <FileText size={14} className="text-[var(--accent)]" />
                ) : kind === 'video' ? (
                  <Film size={14} className="text-[var(--accent)]" />
                ) : (
                  <ImageIcon size={14} className="text-[var(--accent)]" />
                )}
                <span>{uploading ? `Uploading ${progress}%...` : value ? 'Replace File' : 'Upload File'}</span>
              </button>

              {value && (
                <a
                  href={displayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[var(--accent-text)] hover:underline inline-flex items-center gap-1 px-2 py-1"
                >
                  <span>Open</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            {uploading && (
              <div className="w-full h-1.5 rounded-full bg-white dark:bg-[#141416] overflow-hidden border border-[var(--border-soft)]">
                <div
                  className="h-full bg-[var(--accent)] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {helperText && (
              <p className="text-[11px] text-[var(--text-muted)] leading-snug">{helperText}</p>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={accept || defaultAccept}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {/* Optional direct URL input */}
      {allowManualUrl && (
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setErrorMsg(null);
            onUploaded(e.target.value);
          }}
          placeholder="Or paste a public image/file URL (https://...)"
          className="input-x text-xs font-mono"
        />
      )}

      {errorMsg && (
        <div className="flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 rounded-lg px-3 py-2">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
