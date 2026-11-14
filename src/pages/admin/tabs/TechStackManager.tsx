import React, { useState } from 'react';
import { TechStackItem, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Sparkles, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface TechStackManagerProps {
  items: TechStackItem[];
  currentlyLearning: string[];
  onUpdateItems: (updated: TechStackItem[]) => void;
  onUpdateLearning: (updated: string[]) => void;
}

const CATEGORIES = ['Languages', 'Core CS', 'Database', 'Tools'];

export const TechStackManager: React.FC<TechStackManagerProps> = ({
  items,
  currentlyLearning,
  onUpdateItems,
  onUpdateLearning,
}) => {
  const [editingItem, setEditingItem] = useState<TechStackItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [newLearning, setNewLearning] = useState('');
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      name: '',
      category: 'Languages',
      iconCode: '',
      logoUrl: '',
      desc: '',
      level: 'Comfortable',
      levelDots: 4,
      order: items.length + 1,
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: TechStackItem) => {
    setEditingItem({
      ...item,
      logoUrl: item.logoUrl || '',
      level: item.level || '',
      levelDots: item.levelDots ?? 0,
      order: item.order ?? 1,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;

    const toSave: TechStackItem = {
      ...editingItem,
      name: editingItem.name.trim(),
      iconCode:
        editingItem.iconCode.trim() ||
        editingItem.name.trim().slice(0, 2).toUpperCase(),
      logoUrl: editingItem.logoUrl?.trim() || '',
      desc: editingItem.desc.trim(),
      order: Number(editingItem.order) || 1,
    };

    setSaving(true);
    try {
      const updated = await api.saveTechStackItem(toSave);
      onUpdateItems(updated);
      setIsModalOpen(false);
      toast.success(`"${toSave.name}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save tool.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteTechStackItem(deleteTargetId);
      onUpdateItems(updated);
      setDeleteTargetId(null);
      toast.success('Tool removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove tool.');
    }
  };

  const handleAddLearning = async () => {
    if (!newLearning.trim()) return;
    const next = [...currentlyLearning, newLearning.trim()];
    try {
      const saved = await api.updateCurrentlyLearning(next);
      onUpdateLearning(saved);
      setNewLearning('');
      toast.success('Topic added.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add topic.');
    }
  };

  const handleRemoveLearning = async (idx: number) => {
    const next = currentlyLearning.filter((_, i) => i !== idx);
    try {
      const saved = await api.updateCurrentlyLearning(next);
      onUpdateLearning(saved);
      toast.success('Topic removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove topic.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Tech Stack &amp; Tools
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Edit tools, icons, skill dots, categories, and what you are learning right now.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-tech-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Tool</span>
        </button>
      </div>

      {/* Currently Learning Strip Editor */}
      <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[var(--accent)]" />
          <h3 className="font-heading font-bold text-base text-[var(--text)]">
            Currently Learning Strip
          </h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Shown below the tools grid. Remove all topics to hide this strip.
        </p>

        <div className="flex flex-wrap gap-2">
          {currentlyLearning.map((topic, idx) => (
            <span
              key={`${topic}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text)]"
            >
              <span>{topic}</span>
              <button
                type="button"
                onClick={() => handleRemoveLearning(idx)}
                aria-label={`Remove ${topic}`}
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
            placeholder="e.g. Docker, FastAPI"
            value={newLearning}
            onChange={(e) => setNewLearning(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), void handleAddLearning())}
            className="input-x text-sm"
          />
          <button
            type="button"
            onClick={handleAddLearning}
            className="btn-secondary text-xs !py-2 !px-4 shrink-0"
          >
            Add
          </button>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((tech) => (
          <div
            key={tech.id}
            className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-all"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[var(--accent-light)] text-[var(--accent)] font-mono font-bold text-sm flex items-center justify-center shrink-0 p-2 overflow-hidden">
                {tech.logoUrl ? (
                  <img
                    src={withCacheBust(tech.logoUrl)}
                    alt={tech.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span>{tech.iconCode}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-heading font-bold text-sm text-[var(--text)] truncate">
                    {tech.name}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                      tech.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                    }`}
                  >
                    {tech.status}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)] block mt-0.5">
                  {tech.category}
                  {tech.level ? ` · ${tech.level} (${tech.levelDots || 0}/5)` : ''}
                </span>
                <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">{tech.desc}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Order: {tech.order ?? 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(tech)}
                  aria-label="Edit tool"
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => setDeleteTargetId(tech.id)}
                  aria-label="Delete tool"
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-lg w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>

            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-4">
              {items.some((i) => i.id === editingItem.id) ? 'Edit Tool' : 'Add Tool'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Tool / Language Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="Python"
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Category
                  </label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="input-x text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Short Letters (Fallback)
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    placeholder="PY"
                    value={editingItem.iconCode}
                    onChange={(e) => setEditingItem({ ...editingItem, iconCode: e.target.value })}
                    className="input-x text-sm font-mono uppercase"
                  />
                </div>
              </div>

              <FileUploadField
                label="Tool Logo / SVG (Optional)"
                helperText="Upload PNG, SVG or WebP to Supabase Storage or paste a devicon URL."
                value={editingItem.logoUrl || ''}
                folder="tech-stack"
                kind="image"
                previewShape="square"
                onUploaded={(url) => setEditingItem({ ...editingItem, logoUrl: url })}
              />

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  placeholder="Core programming & scripts"
                  value={editingItem.desc}
                  onChange={(e) => setEditingItem({ ...editingItem, desc: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Level Label (Optional)
                  </label>
                  <select
                    value={editingItem.level || ''}
                    onChange={(e) => {
                      const lvl = e.target.value as TechStackItem['level'];
                      const dots =
                        lvl === 'Strong'
                          ? 5
                          : lvl === 'Comfortable'
                          ? 4
                          : lvl === 'Learning'
                          ? 2
                          : 0;
                      setEditingItem({ ...editingItem, level: lvl, levelDots: dots });
                    }}
                    className="input-x text-sm"
                  >
                    <option value="">Hide Level Dots</option>
                    <option value="Learning">Learning</option>
                    <option value="Comfortable">Comfortable</option>
                    <option value="Strong">Strong</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Dots (0 - 5)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={editingItem.levelDots ?? 0}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        levelDots: Math.min(5, Math.max(0, Number(e.target.value) || 0)),
                      })
                    }
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingItem.order ?? 1}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, order: Number(e.target.value) || 1 })
                    }
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={editingItem.status}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, status: e.target.value as ItemStatus })
                    }
                    className="input-x text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--border-soft)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs !py-2 !px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary text-xs !py-2 !px-4 inline-flex items-center gap-1.5"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Tool"
        message="Remove this tool from your tech stack?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
