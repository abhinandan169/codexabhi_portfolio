import React, { useState } from 'react';
import { Counter, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface CountersManagerProps {
  counters: Counter[];
  onUpdate: (updated: Counter[]) => void;
}

const ICONS = ['Clock', 'FolderGit2', 'Code2', 'GitCommit', 'Users2', 'Activity', 'Trophy'];

export const CountersManager: React.FC<CountersManagerProps> = ({ counters, onUpdate }) => {
  const [editingItem, setEditingItem] = useState<Counter | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      label: 'Metric Label',
      value: 100,
      suffix: '+',
      icon_name: 'Code2',
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Counter) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.label.trim()) return;

    setSaving(true);
    try {
      const updated = await api.saveCounter(editingItem);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Counter "${editingItem.label}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save counter.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteCounter(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Counter removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete counter.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Animated Counter Metrics
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Display live animated key performance indicators and career statistics.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-counter-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Counter</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {counters.map((item) => (
          <div
            key={item.id}
            className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)] transition-all"
          >
            <div>
              <div className="text-2xl font-extrabold font-mono text-[var(--text)]">
                {item.prefix}
                {item.value}
                {item.suffix}
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)] mt-1 uppercase tracking-wider">
                {item.label}
              </div>
              <div className="text-[10px] font-mono text-[var(--accent)] mt-0.5">Icon: {item.icon_name}</div>
            </div>

            <div className="flex items-center justify-end gap-1 pt-3 border-t border-[var(--border-soft)] mt-3">
              <button
                onClick={() => handleOpenEdit(item)}
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => setDeleteTargetId(item.id)}
                className="p-1 text-[var(--text-muted)] hover:text-rose-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-sm w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>

            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-4">
              {editingItem.id ? 'Edit Counter' : 'Add Counter'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Metric Label *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.label}
                  onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Numeric Value
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingItem.value}
                    onChange={(e) => setEditingItem({ ...editingItem, value: Number(e.target.value) })}
                    className="input-x text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Suffix (e.g. + or %)
                  </label>
                  <input
                    type="text"
                    value={editingItem.suffix || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, suffix: e.target.value })}
                    className="input-x text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Lucide Icon
                  </label>
                  <select
                    value={editingItem.icon_name}
                    onChange={(e) => setEditingItem({ ...editingItem, icon_name: e.target.value })}
                    className="input-x text-sm"
                  >
                    {ICONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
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
                  <span>{saving ? 'Saving...' : 'Save Counter'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Counter"
        message="Are you sure you want to delete this stat counter?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
