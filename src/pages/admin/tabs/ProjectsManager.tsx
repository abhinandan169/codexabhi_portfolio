import React, { useState } from 'react';
import { Project, ItemStatus } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Star, X, ExternalLink, Search, Loader2, FolderGit2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface ProjectsManagerProps {
  projects: Project[];
  onUpdate: (updated: Project[]) => void;
}

const CATEGORIES: Project['category'][] = ['Python', 'Full Stack', 'Frontend', 'Backend', 'Mobile / AI'];

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({ projects, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [techInput, setTechInput] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');
  const [galleryInput, setGalleryInput] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tech.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenAdd = () => {
    setEditingProject({
      id: Date.now().toString(),
      slug: '',
      title: '',
      description: '',
      category: 'Python',
      role: 'Developer',
      duration: '1 Month',
      tech: ['Python', 'SQLite'],
      image: '',
      preview_video: '',
      preview_gif: '',
      github_url: 'https://github.com',
      live_url: '',
      pinned: false,
      hidden: false,
      status: 'published',
      date: new Date().getFullYear().toString(),
      problem: '',
      solution: '',
      features: [],
      challenges: '',
      learnings: '',
      gallery: [],
    });
    setTechInput('Python, SQLite');
    setFeaturesInput('');
    setGalleryInput('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (proj: Project) => {
    setEditingProject({ ...proj });
    setTechInput(proj.tech.join(', '));
    setFeaturesInput((proj.features || []).join('\n'));
    setGalleryInput((proj.gallery || []).join('\n'));
    setIsModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim()) return;

    const techArray = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const featuresArray = featuresInput
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const galleryArray = galleryInput
      .split('\n')
      .map((g) => g.trim())
      .filter(Boolean);

    const autoSlug =
      editingProject.slug?.trim() ||
      editingProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const updatedProject: Project = {
      ...editingProject,
      slug: autoSlug,
      tech: techArray.length ? techArray : ['Python'],
      features: featuresArray,
      gallery: galleryArray.length ? galleryArray : editingProject.image ? [editingProject.image] : [],
    };

    setSaving(true);
    try {
      const updated = await api.saveProject(updatedProject);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Project "${updatedProject.title}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePinned = async (proj: Project) => {
    try {
      const newPinned = !proj.pinned;
      for (const p of projects) {
        if (p.id === proj.id) {
          await api.saveProject({ ...p, pinned: newPinned });
        } else if (newPinned && p.pinned) {
          await api.saveProject({ ...p, pinned: false });
        }
      }
      const fresh = await api.getProjects();
      onUpdate(fresh);
      toast.success(proj.pinned ? 'Unpinned project.' : `Pinned "${proj.title}" as featured hero!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update pinned state.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteProject(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Project removed from portfolio.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Projects &amp; Case Studies
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Upload project thumbnails, hover preview videos/GIFs, and case study details.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          data-testid="add-project-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Projects Table */}
      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
          <div className="relative w-full max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search projects or tech..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-x pl-9 py-2 text-xs"
            />
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {filteredProjects.length} total projects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Thumbnail</th>
                <th className="py-3 px-4 font-semibold">Title &amp; Category</th>
                <th className="py-3 px-4 font-semibold">Tech Badges</th>
                <th className="py-3 px-4 font-semibold">Featured</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filteredProjects.map((proj) => (
                <tr key={proj.id} className="hover:bg-[var(--bg-alt)] transition-colors">
                  <td className="py-3 px-4 w-20">
                    {proj.image ? (
                      <img
                        src={withCacheBust(proj.image)}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-10 object-cover rounded-md border border-[var(--border)]"
                      />
                    ) : (
                      <div className="w-16 h-10 rounded-md border border-[var(--border)] bg-[var(--bg-alt)] flex items-center justify-center text-[var(--text-muted)]">
                        <FolderGit2 size={15} />
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[var(--text)] text-sm line-clamp-1">{proj.title}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-mono text-[var(--accent-text)] font-semibold">
                        {proj.category}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-alt)] px-1.5 py-0.5 rounded border border-[var(--border)]">
                        /{proj.slug || proj.id}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {proj.tech.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-alt)] border border-[var(--border)]"
                        >
                          {t}
                        </span>
                      ))}
                      {proj.tech.length > 3 && (
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">
                          +{proj.tech.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => void handleTogglePinned(proj)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        proj.pinned
                          ? 'bg-amber-50 text-amber-600 border-amber-300 dark:bg-amber-950/40'
                          : 'text-[var(--text-muted)] border-[var(--border)] hover:bg-[var(--bg-alt)]'
                      }`}
                      title={proj.pinned ? 'Pinned as featured hero' : 'Click to pin as featured hero'}
                    >
                      <Star size={15} className={proj.pinned ? 'fill-amber-500' : ''} />
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                        proj.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
                      }`}
                    >
                      {proj.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`/projects/${proj.slug || proj.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`preview-case-study-${proj.id}`}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg)] transition-colors"
                        title="View Live Case Study"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        onClick={() => handleOpenEdit(proj)}
                        data-testid={`edit-project-${proj.id}`}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg)] transition-colors"
                        title="Edit Project"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTargetId(proj.id)}
                        data-testid={`delete-project-${proj.id}`}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 hover:bg-[var(--bg)] transition-colors"
                        title="Delete Project"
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

      {/* Add / Edit Project Modal */}
      {isModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-3xl w-full max-h-[92vh] overflow-y-auto bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)] rounded-lg hover:bg-[var(--bg-alt)] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--border)] pr-8">
              <div>
                <h3 className="font-heading font-extrabold text-xl text-[var(--text)] tracking-tight">
                  Edit Project &amp; Case Study
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Configure showcase card details, media uploads, tech badges, and case study content.
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleSaveProject(e)} className="space-y-6">
              {/* Section 1: Overview */}
              <div className="space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)] font-bold border-b border-[var(--border-soft)] pb-1">
                  1. Overview &amp; Showcase Card
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        const autoSlug = newTitle
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)/g, '');
                        setEditingProject({
                          ...editingProject,
                          title: newTitle,
                          slug: editingProject.slug ? editingProject.slug : autoSlug,
                        });
                      }}
                      className="input-x text-sm"
                      placeholder="e.g. Student Study Planner"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      Category
                    </label>
                    <select
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as Project['category'],
                        })
                      }
                      className="input-x text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      URL Slug (/projects/:slug)
                    </label>
                    <input
                      type="text"
                      value={editingProject.slug || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, slug: e.target.value.toLowerCase() })
                      }
                      placeholder="student-study-planner"
                      className="input-x text-sm font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      My Role
                    </label>
                    <input
                      type="text"
                      value={editingProject.role || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, role: e.target.value })}
                      placeholder="Python Developer"
                      className="input-x text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      Project Duration
                    </label>
                    <input
                      type="text"
                      value={editingProject.duration || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, duration: e.target.value })
                      }
                      placeholder="1 Month"
                      className="input-x text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Summary / Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingProject.description}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, description: e.target.value })
                    }
                    placeholder="Concise overview of what was built."
                    className="input-x text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Tech Stack Badges (comma separated)
                  </label>
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="Python, SQLite, OOPs"
                    className="input-x text-sm font-mono"
                  />
                </div>

                <FileUploadField
                  label="Primary Thumbnail Image"
                  helperText="Upload a project screenshot (PNG/JPG/WebP up to 5 MB)."
                  value={editingProject.image}
                  folder="projects"
                  kind="image"
                  onUploaded={(url) => setEditingProject({ ...editingProject, image: url })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FileUploadField
                    label="Hover Looping Video (Optional)"
                    helperText="MP4 or WebM up to 15 MB. Plays on card hover."
                    value={editingProject.preview_video || ''}
                    folder="projects/videos"
                    kind="video"
                    onUploaded={(url) =>
                      setEditingProject({ ...editingProject, preview_video: url })
                    }
                  />

                  <FileUploadField
                    label="Hover Looping GIF (Optional)"
                    helperText="GIF up to 5 MB. Shown if no video is provided."
                    value={editingProject.preview_gif || ''}
                    folder="projects/gifs"
                    kind="image"
                    onUploaded={(url) =>
                      setEditingProject({ ...editingProject, preview_gif: url })
                    }
                  />
                </div>
              </div>

              {/* Section 2: Case Study Deep Dive */}
              <div className="space-y-4 pt-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)] font-bold border-b border-[var(--border-soft)] pb-1">
                  2. Case Study Deep Dive Content
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      The Problem Statement
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.problem || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, problem: e.target.value })
                      }
                      className="input-x text-xs resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      The Engineered Solution
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.solution || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, solution: e.target.value })
                      }
                      className="input-x text-xs resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Key Features (one feature per line)
                  </label>
                  <textarea
                    rows={4}
                    value={featuresInput}
                    onChange={(e) => setFeaturesInput(e.target.value)}
                    className="input-x text-xs font-mono resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      Key Challenges Faced
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.challenges || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, challenges: e.target.value })
                      }
                      className="input-x text-xs resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      What I Learned &amp; Insights
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.learnings || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, learnings: e.target.value })
                      }
                      className="input-x text-xs resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Architecture &amp; Screenshot Gallery (one URL per line)
                  </label>
                  <textarea
                    rows={3}
                    value={galleryInput}
                    onChange={(e) => setGalleryInput(e.target.value)}
                    placeholder="https://..."
                    className="input-x text-xs font-mono resize-none"
                  />
                </div>
              </div>

              {/* Section 3: Links & Publication Settings */}
              <div className="space-y-4 pt-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)] font-bold border-b border-[var(--border-soft)] pb-1">
                  3. External Links &amp; Visibility
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      GitHub URL
                    </label>
                    <input
                      type="text"
                      value={editingProject.github_url}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, github_url: e.target.value })
                      }
                      className="input-x text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                      Live Production Demo URL
                    </label>
                    <input
                      type="text"
                      value={editingProject.live_url}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, live_url: e.target.value })
                      }
                      className="input-x text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProject.pinned}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, pinned: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--accent)] rounded"
                    />
                    <span className="font-semibold text-[var(--text)]">
                      Pin as Featured Flagship Showcase Hero
                    </span>
                  </label>

                  <div className="flex items-center gap-4">
                    <span className="text-xs text-[var(--text-muted)] font-mono">Status:</span>
                    {(['published', 'draft'] as ItemStatus[]).map((status) => (
                      <label key={status} className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="p_status"
                          checked={editingProject.status === status}
                          onChange={() => setEditingProject({ ...editingProject, status })}
                          className="accent-[var(--accent)]"
                        />
                        <span className="capitalize">{status}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs !py-2.5 !px-5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary text-xs !py-2.5 !px-6 flex items-center gap-2"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{saving ? 'Saving...' : 'Save Project & Case Study'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Project"
        message="Are you sure you want to delete this project? This will remove it from the public portfolio showcase."
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
