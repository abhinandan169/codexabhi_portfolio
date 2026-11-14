import React, { useState } from 'react';
import { Certificate, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Award, ExternalLink, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface CertificatesManagerProps {
  certificates: Certificate[];
  onUpdate: (updated: Certificate[]) => void;
}

export const CertificatesManager: React.FC<CertificatesManagerProps> = ({
  certificates,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] = useState<Certificate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      title: '',
      issuer: '',
      issue_date: new Date().getFullYear().toString(),
      credential_url: '',
      image: '',
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Certificate) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.title.trim()) return;

    setSaving(true);
    try {
      const updated = await api.saveCertificate(editingItem);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Certificate "${editingItem.title}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteCertificate(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Certificate removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete certificate.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Certifications &amp; Credentials
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Display your official industry credentials, cloud badges, and exam achievements.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-certificate-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Credential</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <div
            key={cert.id}
            className="card-soft overflow-hidden bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-alt)] border-b border-[var(--border)] flex items-center justify-center">
                {cert.image ? (
                  <img
                    src={withCacheBust(cert.image)}
                    alt={cert.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-[var(--text-muted)]">
                    <Award size={28} className="text-[var(--accent)] opacity-70" />
                    <span className="text-[11px] font-mono">No Certificate Image</span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono text-[var(--accent)] font-semibold">
                    {cert.issuer}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                      cert.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base text-[var(--text)] mb-2 line-clamp-1">
                  {cert.title}
                </h3>
                <p className="text-xs font-mono text-[var(--text-muted)]">{cert.issue_date}</p>
              </div>
            </div>

            <div className="p-5 pt-0 flex items-center justify-between border-t border-[var(--border-soft)] mt-4">
              {cert.credential_url ? (
                <a
                  href={cert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] inline-flex items-center gap-1 pt-3"
                >
                  <span>Verify URL</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span className="text-[11px] font-mono text-[var(--text-muted)] pt-3">No URL</span>
              )}
              <div className="flex items-center gap-1 pt-3">
                <button
                  onClick={() => handleOpenEdit(cert)}
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => setDeleteTargetId(cert.id)}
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
              {certificates.some((c) => c.id === editingItem.id)
                ? 'Edit Certificate'
                : 'Add Certificate'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Certificate Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Issuing Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.issuer}
                    onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Issue Date / Validity
                  </label>
                  <input
                    type="text"
                    value={editingItem.issue_date}
                    onChange={(e) => setEditingItem({ ...editingItem, issue_date: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Verification / Credential URL
                  </label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editingItem.credential_url}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, credential_url: e.target.value })
                    }
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Publication Status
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

              <FileUploadField
                label="Certificate Image (Optional)"
                helperText="Upload PNG, JPG or WebP to Supabase Storage or paste a public URL."
                value={editingItem.image}
                folder="certificates"
                kind="image"
                previewShape="landscape"
                onUploaded={(url) => setEditingItem({ ...editingItem, image: url })}
              />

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
        title="Delete Certificate"
        message="Are you sure you want to delete this credential?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
