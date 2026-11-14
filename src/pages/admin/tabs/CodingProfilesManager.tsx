import React, { useState } from 'react';
import { CodingProfile, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Code2, Terminal, Award, Trophy, Globe, Cpu, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface CodingProfilesManagerProps {
  profiles: CodingProfile[];
  onUpdate: (updated: CodingProfile[]) => void;
}

const ICONS: CodingProfile['iconName'][] = ['Code2', 'Terminal', 'Award', 'Trophy', 'Globe', 'Cpu'];

export const CodingProfilesManager: React.FC<CodingProfilesManagerProps> = ({
  profiles,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] = useState<CodingProfile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      platform: '',
      handle: 'abhinandan169',
      rating: '',
      metricLabel: '',
      detail: '',
      badge: '',
      brandColor: '#E53935',
      url: 'https://',
      iconName: 'Code2',
      order: profiles.length + 1,
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: CodingProfile) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.platform.trim()) return;

    const toSave: CodingProfile = {
      ...editingItem,
      platform: editingItem.platform.trim(),
      handle: editingItem.handle.trim(),
      rating: editingItem.rating.trim(),
      metricLabel: editingItem.metricLabel.trim(),
      badge: editingItem.badge.trim(),
      detail: editingItem.detail.trim(),
      order: Number(editingItem.order) || 1,
    };

    setSaving(true);
    try {
      const updated = await api.saveCodingProfile(toSave);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`"${toSave.platform}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save coding profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteCodingProfile(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Profile card deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete coding profile.');
    }
  };

  const renderIcon = (name: CodingProfile['iconName']) => {
    switch (name) {
      case 'Terminal':
        return <Terminal size={20} />;
      case 'Award':
        return <Award size={20} />;
      case 'Trophy':
        return <Trophy size={20} />;
      case 'Globe':
        return <Globe size={20} />;
      case 'Cpu':
        return <Cpu size={20} />;
      default:
        return <Code2 size={20} />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Coding Profiles
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Edit your coding profile cards. Leave badge or stat fields blank to hide them.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-coding-profile-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-all"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${p.brandColor || '#E53935'} 15%, transparent)`,
                    color: p.brandColor || '#E53935',
                  }}
                >
                  {renderIcon(p.iconName)}
                </div>
                {p.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-alt)] border border-[var(--border)]">
                    {p.badge}
                  </span>
                )}
              </div>

              <h3 className="font-heading font-bold text-base text-[var(--text)]">{p.platform}</h3>
              <p className="text-xs font-mono text-[var(--text-muted)] mb-3">@{p.handle}</p>

              {(p.rating || p.metricLabel) && (
                <div className="p-2.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--border-soft)] mb-2">
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                    {p.metricLabel}
                  </span>
                  <span className="text-lg font-extrabold font-mono text-[var(--accent)]">
                    {p.rating}
                  </span>
                </div>
              )}

              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{p.detail}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                  p.status === 'published'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                }`}
              >
                {p.status}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(p)}
                  aria-label="Edit profile"
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => setDeleteTargetId(p.id)}
                  aria-label="Delete profile"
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
              {profiles.some((p) => p.id === editingItem.id)
                ? 'Edit Coding Profile'
                : 'Add Coding Profile'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Platform *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="LeetCode"
                    value={editingItem.platform}
                    onChange={(e) => setEditingItem({ ...editingItem, platform: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    placeholder="abhinandan169"
                    value={editingItem.handle}
                    onChange={(e) => setEditingItem({ ...editingItem, handle: e.target.value })}
                    className="input-x text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Profile URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://leetcode.com/u/abhinandan169"
                  value={editingItem.url}
                  onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Badge (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Daily Practice (blank to hide)"
                    value={editingItem.badge}
                    onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Brand Color
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={editingItem.brandColor || '#E53935'}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, brandColor: e.target.value })
                      }
                      className="w-10 h-9 rounded-lg border border-[var(--border)] bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={editingItem.brandColor}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, brandColor: e.target.value })
                      }
                      className="input-x text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Stat Label (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Problems Solved"
                    value={editingItem.metricLabel}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, metricLabel: e.target.value })
                    }
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Stat Value (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="250+"
                    value={editingItem.rating}
                    onChange={(e) => setEditingItem({ ...editingItem, rating: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editingItem.detail}
                  onChange={(e) => setEditingItem({ ...editingItem, detail: e.target.value })}
                  className="input-x text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Icon
                  </label>
                  <select
                    value={editingItem.iconName}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        iconName: e.target.value as CodingProfile['iconName'],
                      })
                    }
                    className="input-x text-sm"
                  >
                    {ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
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
        title="Delete Profile"
        message="Remove this coding profile card?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
