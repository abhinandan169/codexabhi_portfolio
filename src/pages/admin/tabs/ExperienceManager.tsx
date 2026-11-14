import React, { useState } from 'react';
import { Experience, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, Briefcase, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface ExperienceManagerProps {
  experience: Experience[];
  onUpdate: (updated: Experience[]) => void;
}

export const ExperienceManager: React.FC<ExperienceManagerProps> = ({ experience, onUpdate }) => {
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [techText, setTechText] = useState('');
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      role: '',
      company: '',
      employmentType: 'Internship',
      location: 'Remote',
      startDate: '',
      endDate: '',
      currentlyWorking: false,
      description: '',
      technologies: [],
      companyLogo: '',
      order: experience.length + 1,
      status: 'published',
    });
    setTechText('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Experience) => {
    setEditingItem({
      ...item,
      employmentType: item.employmentType || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      currentlyWorking: Boolean(item.currentlyWorking),
      technologies: Array.isArray(item.technologies) ? item.technologies : [],
      companyLogo: item.companyLogo || '',
      order: item.order ?? 1,
    });
    setTechText(Array.isArray(item.technologies) ? item.technologies.join(', ') : '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.role.trim()) return;

    const technologies = techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedItem: Experience = {
      ...editingItem,
      technologies,
      endDate: editingItem.currentlyWorking ? 'Present' : editingItem.endDate.trim(),
      order: Number(editingItem.order) || 1,
    };

    setSaving(true);
    try {
      const updatedList = await api.saveExperience(updatedItem);
      onUpdate(updatedList);
      setIsModalOpen(false);
      toast.success(`Experience at "${updatedItem.company}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteExperience(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Experience entry deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete experience.');
    }
  };

  const sortedExperience = [...experience].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Work Experience
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Add your roles, companies, dates, and tools. If empty, this section hides automatically.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-experience-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Experience</span>
        </button>
      </div>

      {sortedExperience.length === 0 ? (
        <div className="card-soft p-12 text-center bg-white dark:bg-[#141416] border border-[var(--border)] text-sm text-[var(--text-secondary)]">
          No experience entries yet. Public section will stay hidden until you add one.
        </div>
      ) : (
        <div className="space-y-4">
          {sortedExperience.map((item) => {
            const dateRange =
              item.startDate || item.endDate
                ? `${item.startDate || ''}${item.startDate ? ' — ' : ''}${
                    item.currentlyWorking ? 'Present' : item.endDate || ''
                  }`
                : item.period || '';
            const techList = Array.isArray(item.technologies) ? item.technologies : [];

            return (
              <div
                key={item.id}
                className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:border-[var(--accent)] transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0 overflow-hidden">
                    {item.companyLogo ? (
                      <img
                        src={withCacheBust(item.companyLogo)}
                        alt={item.company}
                        className="w-full h-full object-cover bg-white"
                      />
                    ) : (
                      <Briefcase size={20} />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading font-bold text-lg text-[var(--text)]">{item.role}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                          item.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                      {[item.company, item.employmentType, item.location].filter(Boolean).join(' · ')}
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      {dateRange && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[var(--accent-light)] text-[var(--accent)]">
                          {dateRange}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        Order: {item.order ?? 1}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                      {item.description}
                    </p>
                    {techList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {techList.map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-mono px-2.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:self-start">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    aria-label="Edit experience"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)]"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteTargetId(item.id)}
                    aria-label="Delete experience"
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-rose-600 hover:bg-[var(--bg-alt)]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-xl w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>

            <h3 className="font-heading font-bold text-xl text-[var(--text)] mb-4">
              {experience.some((e) => e.id === editingItem.id)
                ? 'Edit Experience'
                : 'Add Experience'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Python Developer Intern"
                    value={editingItem.role}
                    onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Company *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Company or Organization"
                    value={editingItem.company}
                    onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Type (Full-time, Intern, Freelance)
                  </label>
                  <input
                    type="text"
                    placeholder="Internship / Full-time"
                    value={editingItem.employmentType || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, employmentType: e.target.value })
                    }
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Remote / Delhi"
                    value={editingItem.location}
                    onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Start Date
                  </label>
                  <input
                    type="text"
                    placeholder="Jun 2024"
                    value={editingItem.startDate}
                    onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    End Date
                  </label>
                  <input
                    type="text"
                    disabled={editingItem.currentlyWorking}
                    placeholder={editingItem.currentlyWorking ? 'Present' : 'Dec 2024'}
                    value={editingItem.currentlyWorking ? 'Present' : editingItem.endDate}
                    onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                    className="input-x text-sm disabled:opacity-50"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
                <span className="text-xs font-semibold text-[var(--text)]">
                  I currently work here
                </span>
                <input
                  type="checkbox"
                  checked={editingItem.currentlyWorking}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, currentlyWorking: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent)] rounded"
                />
              </label>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Short Summary
                </label>
                <textarea
                  rows={3}
                  placeholder="Write 1-2 short sentences about what you worked on."
                  value={editingItem.description}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
                  className="input-x text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Technologies (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Python, SQLite, Git, REST API"
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  className="input-x text-sm font-mono"
                />
              </div>

              <FileUploadField
                label="Company Logo (Optional)"
                helperText="Upload logo to Supabase Storage or paste a public URL."
                value={editingItem.companyLogo || ''}
                folder="experience"
                kind="image"
                previewShape="square"
                onUploaded={(url) => setEditingItem({ ...editingItem, companyLogo: url })}
              />

              <div className="grid grid-cols-2 gap-3">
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
                      setEditingItem({
                        ...editingItem,
                        status: e.target.value as ItemStatus,
                      })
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
        title="Delete Experience"
        message="Remove this experience entry from your portfolio?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
