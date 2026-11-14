import React, { useState } from 'react';
import { Education, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, X, GraduationCap, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface EducationManagerProps {
  education: Education[];
  onUpdate: (updated: Education[]) => void;
}

export const EducationManager: React.FC<EducationManagerProps> = ({ education, onUpdate }) => {
  const [editingItem, setEditingItem] = useState<Education | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingItem({
      id: Date.now().toString(),
      degree: '',
      college: '',
      university: '',
      year: '',
      gradeType: '',
      gradeValue: '',
      description: '',
      order: education.length + 1,
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Education) => {
    setEditingItem({
      ...item,
      college: item.college || item.institution || '',
      university: item.university || '',
      year: item.year || item.period || '',
      gradeType: item.gradeType || '',
      gradeValue: item.gradeValue || '',
      description: item.description || '',
      order: item.order ?? 1,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.degree.trim()) return;

    const toSave: Education = {
      ...editingItem,
      college: editingItem.college.trim(),
      university: editingItem.university.trim(),
      year: editingItem.year.trim(),
      gradeValue: editingItem.gradeValue?.trim() || '',
      description: editingItem.description?.trim() || '',
      order: Number(editingItem.order) || 1,
    };

    setSaving(true);
    try {
      const updated = await api.saveEducation(toSave);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success('Education entry saved!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save education entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteEducation(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Education entry removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete education entry.');
    }
  };

  const sortedEducation = [...education].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Education
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Add or update your degrees, college, university, years, and grades.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-education-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Education</span>
        </button>
      </div>

      {sortedEducation.length === 0 ? (
        <div className="card-soft p-12 text-center bg-white dark:bg-[#141416] border border-[var(--border)] text-sm text-[var(--text-secondary)]">
          No education entries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {sortedEducation.map((item) => {
            const schoolLine = [item.college || item.institution, item.university]
              .filter(Boolean)
              .join(' · ');
            const yearLabel = item.year || item.period || '';
            const gradeLabel = item.gradeValue
              ? item.gradeType === 'Percentage'
                ? `Percentage: ${item.gradeValue.replace(/%$/, '')}%`
                : item.gradeType === 'CGPA'
                ? `CGPA: ${item.gradeValue}`
                : item.gradeValue
              : '';

            return (
              <div
                key={item.id}
                className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:border-[var(--accent)] transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading font-bold text-lg text-[var(--text)]">
                        {item.degree}
                      </h3>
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
                    {schoolLine && (
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                        {schoolLine}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      {yearLabel && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[var(--accent-light)] text-[var(--accent)]">
                          {yearLabel}
                        </span>
                      )}
                      {gradeLabel && (
                        <span className="text-xs font-mono text-[var(--text-muted)] font-semibold">
                          {gradeLabel}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        Order: {item.order ?? 1}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:self-start">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    aria-label="Edit education"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)]"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteTargetId(item.id)}
                    aria-label="Delete education"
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
              {education.some((e) => e.id === editingItem.id) ? 'Edit Education' : 'Add Education'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Degree *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Bachelor of Computer Applications (BCA)"
                  value={editingItem.degree}
                  onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                  className="input-x text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    College / School
                  </label>
                  <input
                    type="text"
                    placeholder="Department of Computer Applications"
                    value={editingItem.college}
                    onChange={(e) => setEditingItem({ ...editingItem, college: e.target.value })}
                    className="input-x text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    University / Board
                  </label>
                  <input
                    type="text"
                    placeholder="State University"
                    value={editingItem.university}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, university: e.target.value })
                    }
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Year
                  </label>
                  <input
                    type="text"
                    placeholder="2023 - 2026"
                    value={editingItem.year}
                    onChange={(e) => setEditingItem({ ...editingItem, year: e.target.value })}
                    className="input-x text-sm"
                  />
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
                      setEditingItem({
                        ...editingItem,
                        status: e.target.value as ItemStatus,
                      })
                    }
                    className="input-x text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Grade Type (Optional)
                  </label>
                  <select
                    value={editingItem.gradeType || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        gradeType: e.target.value as '' | 'CGPA' | 'Percentage',
                      })
                    }
                    className="input-x text-sm"
                  >
                    <option value="">None</option>
                    <option value="CGPA">CGPA</option>
                    <option value="Percentage">Percentage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Grade Value (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder={editingItem.gradeType === 'Percentage' ? '86' : '8.4'}
                    value={editingItem.gradeValue || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, gradeValue: e.target.value })
                    }
                    className="input-x text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Short Note (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional short note (leave blank to hide)"
                  value={editingItem.description || ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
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
        title="Delete Education"
        message="Remove this education entry from your portfolio?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
