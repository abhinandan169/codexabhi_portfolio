import React, { useState } from 'react';
import { SocialLink } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, ExternalLink, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface SocialLinksManagerProps {
  socialLinks: SocialLink[];
  onUpdate: (updated: SocialLink[]) => void;
}

const PLATFORMS: SocialLink['platform'][] = [
  'github',
  'linkedin',
  'twitter',
  'whatsapp',
  'email',
  'leetcode',
  'codeforces',
  'hackerrank',
];

export const SocialLinksManager: React.FC<SocialLinksManagerProps> = ({
  socialLinks,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] = useState<SocialLink | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com',
      icon: 'Github',
      enabled: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SocialLink) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.url.trim()) return;

    setSaving(true);
    try {
      const updated = await api.saveSocialLink(editingItem);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Social link for ${editingItem.label} saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save social link.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (item: SocialLink) => {
    const updatedItem = { ...item, enabled: !item.enabled };
    try {
      const updated = await api.saveSocialLink(updatedItem);
      onUpdate(updated);
      toast.success(`${item.label} ${updatedItem.enabled ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle social link.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteSocialLink(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Social link removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete social link.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Social Networks & Communication Handles
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Configure links for the floating dock, contact section, and footer.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-social-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Social Link</span>
        </button>
      </div>

      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Platform & Label</th>
                <th className="py-3 px-4 font-semibold">Target URL</th>
                <th className="py-3 px-4 font-semibold">Active in Dock</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {socialLinks.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg-alt)] transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-[var(--text)] text-sm">{item.label}</span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] block capitalize">
                      {item.platform}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)] max-w-xs truncate">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{item.url}</span>
                      <ExternalLink size={12} />
                    </a>
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={() => handleToggleEnabled(item)}
                      className="w-4 h-4 accent-[var(--accent)] rounded cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)]"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTargetId(item.id)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-md w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>

            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-4">
              {editingItem.id ? 'Edit Social Link' : 'Add Social Link'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Platform Type
                </label>
                <select
                  value={editingItem.platform}
                  onChange={(e) => {
                    const plat = e.target.value as SocialLink['platform'];
                    setEditingItem({
                      ...editingItem,
                      platform: plat,
                      label: plat.charAt(0).toUpperCase() + plat.slice(1),
                    });
                  }}
                  className="input-x text-sm capitalize"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Display Label *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.label}
                  onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Target Destination URL *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.url}
                  onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                  className="input-x text-sm font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="linkEnabled"
                  checked={editingItem.enabled}
                  onChange={(e) => setEditingItem({ ...editingItem, enabled: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)] rounded"
                />
                <label htmlFor="linkEnabled" className="text-xs font-semibold text-[var(--text)] cursor-pointer">
                  Display on site and floating dock
                </label>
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
        title="Delete Social Link"
        message="Are you sure you want to delete this social link?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
