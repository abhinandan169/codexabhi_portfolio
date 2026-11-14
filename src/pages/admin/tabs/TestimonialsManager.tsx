import React, { useState } from 'react';
import { Testimonial, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Star, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface TestimonialsManagerProps {
  testimonials: Testimonial[];
  onUpdate: (updated: Testimonial[]) => void;
}

export const TestimonialsManager: React.FC<TestimonialsManagerProps> = ({
  testimonials,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      name: '',
      role: 'Engineering Manager',
      company: 'Tech Corp',
      avatar: '',
      content: '',
      rating: 5,
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Testimonial) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;

    setSaving(true);
    try {
      const updated = await api.saveTestimonial(editingItem);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Review from "${editingItem.name}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteTestimonial(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Testimonial deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete testimonial.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Client &amp; Peer Testimonials
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Manage peer endorsements, client reviews, ratings, and avatars.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-testimonial-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((item) => (
          <div
            key={item.id}
            className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)] transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  {item.avatar ? (
                    <img
                      src={withCacheBust(item.avatar)}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-[var(--border)]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[var(--accent-light)] text-[var(--accent-text)] font-bold text-sm flex items-center justify-center border border-[var(--border)]">
                      {item.name.slice(0, 2).toUpperCase() || 'PR'}
                    </div>
                  )}
                  <div>
                    <h3 className="font-heading font-bold text-sm text-[var(--text)]">{item.name}</h3>
                    <p className="text-xs font-semibold text-[var(--accent)]">{item.role}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">{item.company}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold shrink-0 ${
                    item.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < item.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'
                    }
                  />
                ))}
              </div>

              <p className="text-xs text-[var(--text-secondary)] italic leading-relaxed">
                &quot;{item.content}&quot;
              </p>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-[var(--border-soft)] mt-4">
              <button
                onClick={() => handleOpenEdit(item)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => setDeleteTargetId(item.id)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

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
              {testimonials.some((t) => t.id === editingItem.id)
                ? 'Edit Testimonial'
                : 'Add Testimonial'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Reviewer Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={editingItem.role}
                    onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={editingItem.company}
                    onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <FileUploadField
                label="Reviewer Avatar (Optional)"
                helperText="Upload photo to Supabase Storage or leave blank to display initials."
                value={editingItem.avatar}
                folder="testimonials"
                kind="image"
                previewShape="circle"
                onUploaded={(url) => setEditingItem({ ...editingItem, avatar: url })}
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Star Rating (1-5)
                  </label>
                  <select
                    value={editingItem.rating}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, rating: Number(e.target.value) })
                    }
                    className="input-x text-sm"
                  >
                    <option value={5}>5 Stars - Outstanding</option>
                    <option value={4}>4 Stars - Great</option>
                    <option value={3}>3 Stars - Good</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={editingItem.status}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        status: e.target.value as ItemStatus,
                      })
                    }
                    className="input-x text-sm"
                  >
                    <option value="published">Published (Visible)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Quote Content *
                </label>
                <textarea
                  rows={4}
                  required
                  value={editingItem.content}
                  onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                  className="input-x text-sm resize-none"
                />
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
        title="Delete Testimonial"
        message="Are you sure you want to remove this client endorsement?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
