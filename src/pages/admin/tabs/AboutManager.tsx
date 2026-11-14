import React, { useState } from 'react';
import { AboutData, AboutImage, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { uploadPortfolioFile, withCacheBust } from '../../../lib/storage';
import { toast } from 'sonner';
import {
  Save,
  Upload,
  Trash2,
  GripVertical,
  Plus,
  Image as ImageIcon,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Loader2,
} from 'lucide-react';

interface AboutManagerProps {
  initialAbout: AboutData;
  onUpdate: (updated: AboutData) => void;
}

const ICON_OPTIONS = [
  { value: 'Code2', label: 'Code' },
  { value: 'Zap', label: 'Lightning' },
  { value: 'Sparkles', label: 'Sparkles' },
  { value: 'Cpu', label: 'CPU' },
  { value: 'Layers', label: 'Layers' },
  { value: 'Terminal', label: 'Terminal' },
  { value: 'Shield', label: 'Shield' },
  { value: 'Heart', label: 'Heart' },
];

export const AboutManager: React.FC<AboutManagerProps> = ({ initialAbout, onUpdate }) => {
  const [about, setAbout] = useState<AboutData>(initialAbout);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const orderedImages = about.images.map((img, i) => ({ ...img, order: i }));
      const saved = await api.updateAbout({ ...about, images: orderedImages });
      setAbout(saved);
      onUpdate(saved);
      setIsSaved(true);
      toast.success('About section saved to Supabase!');
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save About section.');
    } finally {
      setSaving(false);
    }
  };

  const updateCard = (idx: number, field: 'icon' | 'title' | 'desc', value: string) => {
    const nextCards = about.cards.map((c, i) => (i === idx ? { ...c, [field]: value } : c));
    setAbout({ ...about, cards: nextCards });
    setIsSaved(false);
  };

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingFiles(true);
    try {
      for (const file of Array.from(files)) {
        const res = await uploadPortfolioFile(file, 'about', { kind: 'image' });
        const newImg: AboutImage = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          url: res.publicUrl,
          alt: file.name.replace(/\.[^/.]+$/, ''),
          order: 0,
        };
        setAbout((prev) => ({
          ...prev,
          images: [...prev.images, newImg].map((img, i) => ({ ...img, order: i })),
        }));
        setIsSaved(false);
        toast.success(`Uploaded "${file.name}" to Supabase Storage!`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    const newImg: AboutImage = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      url: newImageUrl.trim(),
      alt: newImageAlt.trim() || 'About section photo',
      order: about.images.length,
    };
    setAbout({
      ...about,
      images: [...about.images, newImg],
    });
    setNewImageUrl('');
    setNewImageAlt('');
    setIsSaved(false);
    toast.success('Image added! Click Save Changes to persist.');
  };

  const handleDeleteImage = (id: string) => {
    setAbout({
      ...about,
      images: about.images.filter((img) => img.id !== id).map((img, i) => ({ ...img, order: i })),
    });
    setIsSaved(false);
  };

  const handleImageAltChange = (id: string, alt: string) => {
    setAbout({
      ...about,
      images: about.images.map((img) => (img.id === id ? { ...img, alt } : img)),
    });
    setIsSaved(false);
  };

  const moveImage = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= about.images.length || fromIdx === toIdx) return;
    const list = [...about.images];
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setAbout({
      ...about,
      images: list.map((img, i) => ({ ...img, order: i })),
    });
    setIsSaved(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            About Section
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Edit your story, 3 highlight cards, bottom banner, and photos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={about.status}
            onChange={(e) => {
              setAbout({ ...about, status: e.target.value as ItemStatus });
              setIsSaved(false);
            }}
            data-testid="about-status-select"
            className="input-x text-xs py-2 w-auto font-semibold"
          >
            <option value="published">Published</option>
            <option value="draft">Draft (Hidden)</option>
          </select>

          <button
            onClick={() => void handleSave()}
            disabled={saving}
            data-testid="about-save-btn"
            className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-3">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">About Me Text</h3>
            <textarea
              rows={5}
              value={about.bio}
              onChange={(e) => {
                setAbout({ ...about, bio: e.target.value });
                setIsSaved(false);
              }}
              placeholder="Write a short paragraph about yourself..."
              className="input-x resize-none text-sm"
            />
          </div>

          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              3 Highlight Cards
            </h3>

            <div className="space-y-4">
              {about.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Icon
                      </label>
                      <select
                        value={card.icon}
                        onChange={(e) => updateCard(idx, 'icon', e.target.value)}
                        className="input-x text-xs py-2"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Card {idx + 1} Title
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => updateCard(idx, 'title', e.target.value)}
                        placeholder="Card title"
                        className="input-x text-xs py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Short Description
                    </label>
                    <input
                      type="text"
                      value={card.desc}
                      onChange={(e) => updateCard(idx, 'desc', e.target.value)}
                      placeholder="One short sentence"
                      className="input-x text-xs py-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Bottom Banner Box
            </h3>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Banner Title
              </label>
              <input
                type="text"
                value={about.ctaTitle}
                onChange={(e) => {
                  setAbout({ ...about, ctaTitle: e.target.value });
                  setIsSaved(false);
                }}
                placeholder="Let's build something great together."
                className="input-x text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Banner Text
              </label>
              <input
                type="text"
                value={about.ctaText}
                onChange={(e) => {
                  setAbout({ ...about, ctaText: e.target.value });
                  setIsSaved(false);
                }}
                placeholder="Currently available for full-time roles, freelance, and collaborations."
                className="input-x text-sm"
              />
            </div>
          </div>
        </div>

        {/* Right 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon size={18} className="text-[var(--accent)]" />
                <h3 className="font-heading font-bold text-base text-[var(--text)]">
                  About Images
                </h3>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => {
                    setAbout({ ...about, displayMode: 'single' });
                    setIsSaved(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    about.displayMode === 'single'
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAbout({ ...about, displayMode: 'slider' });
                    setIsSaved(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                    about.displayMode === 'slider'
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <SlidersHorizontal size={11} />
                  <span>Slider</span>
                </button>
              </div>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                void addFiles(e.dataTransfer.files);
              }}
              className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-colors text-center ${
                isDraggingFile
                  ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                  : 'border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-alt)]'
              }`}
            >
              {uploadingFiles ? (
                <Loader2 size={22} className="animate-spin text-[var(--accent)]" />
              ) : (
                <Upload size={22} className="text-[var(--accent)]" />
              )}
              <div className="text-xs font-semibold text-[var(--text)]">
                {uploadingFiles ? 'Uploading to Supabase...' : 'Drop images here or click to upload'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">PNG, JPG, WebP up to 5 MB</div>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadingFiles}
                onChange={(e) => void addFiles(e.target.files)}
                className="hidden"
              />
            </label>

            <div className="space-y-2 pt-2 border-t border-[var(--border-soft)]">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Or add image link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="input-x text-xs py-2"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="btn-secondary text-xs !py-2 !px-3 shrink-0"
                >
                  <Plus size={15} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {about.images.length === 0 ? (
                <div className="text-center py-6 text-xs text-[var(--text-muted)]">
                  No images yet. Upload a photo or add a link above.
                </div>
              ) : (
                about.images.map((img, idx) => (
                  <div
                    key={img.id}
                    draggable
                    onDragStart={() => setDraggedIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedIdx !== null) {
                        moveImage(draggedIdx, idx);
                        setDraggedIdx(null);
                      }
                    }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] group"
                  >
                    <div
                      className="cursor-grab text-[var(--text-muted)] hover:text-[var(--text)] pt-2"
                      title="Drag to reorder"
                    >
                      <GripVertical size={16} />
                    </div>

                    <img
                      src={withCacheBust(img.url)}
                      alt={img.alt || 'About photo'}
                      className="w-16 h-16 rounded-lg object-cover border border-[var(--border)] shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          Image #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx - 1)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-30"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx + 1)}
                            disabled={idx === about.images.length - 1}
                            aria-label="Move down"
                            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-30"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteImage(img.id)}
                            aria-label="Remove image"
                            className="p-1 rounded text-[var(--text-muted)] hover:text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={img.alt}
                        onChange={(e) => handleImageAltChange(img.id, e.target.value)}
                        placeholder="Describe image (alt text)"
                        className="input-x text-xs py-1.5"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
