import React, { useState } from 'react';
import { BlogPost, ItemStatus } from '../../../types';
import { api, defaultProfile } from '../../../services/api';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Star, X, ExternalLink, Search, Eye, Code, BookOpen, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { MarkdownRenderer } from '../../../components/common/MarkdownRenderer';
import { FileUploadField } from '../../../components/admin/FileUploadField';
import { withCacheBust } from '../../../lib/storage';

interface BlogManagerProps {
  posts: BlogPost[];
  onUpdate: (updated: BlogPost[]) => void;
}

export const BlogManager: React.FC<BlogManagerProps> = ({ posts, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredPosts = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
      p.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateReadingTime = (text: string) => {
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  };

  const handleOpenAdd = async () => {
    let profile = defaultProfile;
    try {
      profile = await api.getProfile();
    } catch {
      // use fallback author info
    }
    setEditingPost({
      id: `post-${Date.now()}`,
      slug: '',
      title: '',
      excerpt: '',
      content:
        '## Introduction\n\nWrite your technical article here in **Markdown**.\n\n### Key Takeaways\n\n```python\ndef hello():\n    print("Clean code")\n```',
      cover_image: '',
      tags: ['Python', 'Engineering'],
      reading_time: '3 min read',
      published_at: new Date().toISOString().split('T')[0],
      author: {
        name: profile.name,
        avatar: profile.photo,
        role: profile.role,
      },
      featured: false,
      status: 'published',
    });
    setTagsInput('Python, Engineering');
    setActiveTab('write');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (post: BlogPost) => {
    setEditingPost({ ...post });
    setTagsInput(post.tags.join(', '));
    setActiveTab('write');
    setIsModalOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editingPost.title.trim()) return;

    const tagsArray = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const autoSlug =
      editingPost.slug?.trim() ||
      editingPost.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const autoReadingTime = calculateReadingTime(editingPost.content);

    const updatedPost: BlogPost = {
      ...editingPost,
      slug: autoSlug,
      tags: tagsArray.length ? tagsArray : ['Engineering'],
      reading_time: editingPost.reading_time || autoReadingTime,
    };

    setSaving(true);
    try {
      const updated = await api.saveBlogPost(updatedPost);
      onUpdate(updated);
      setIsModalOpen(false);
      toast.success(`Article "${updatedPost.title}" saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (post: BlogPost) => {
    try {
      const updated = await api.saveBlogPost({ ...post, featured: !post.featured });
      onUpdate(updated);
      toast.success(post.featured ? 'Removed from featured banner' : 'Marked as featured article!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update article.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteBlogPost(deleteTargetId);
      onUpdate(updated);
      setDeleteTargetId(null);
      toast.success('Article deleted from blog.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Blog &amp; Technical Notes
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Author and publish markdown articles with Supabase cover image uploads.
          </p>
        </div>

        <button
          onClick={() => void handleOpenAdd()}
          data-testid="add-blog-btn"
          className="btn-primary text-xs !py-2.5 !px-4 flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>New Article</span>
        </button>
      </div>

      {/* Posts Table */}
      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
          <div className="relative w-full max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search notes or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-x pl-9 py-2 text-xs"
            />
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {filteredPosts.length} articles
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Cover</th>
                <th className="py-3 px-4 font-semibold">Title &amp; Slug</th>
                <th className="py-3 px-4 font-semibold">Tags</th>
                <th className="py-3 px-4 font-semibold">Read Time</th>
                <th className="py-3 px-4 font-semibold">Featured</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filteredPosts.map((post) => (
                <tr key={post.id} className="hover:bg-[var(--bg-alt)] transition-colors">
                  <td className="py-3 px-4 w-20">
                    {post.cover_image ? (
                      <img
                        src={withCacheBust(post.cover_image)}
                        alt={post.title}
                        className="w-16 h-10 object-cover rounded-md border border-[var(--border)]"
                      />
                    ) : (
                      <div className="w-16 h-10 rounded-md border border-[var(--border)] bg-[var(--bg-alt)] flex items-center justify-center text-[var(--text-muted)]">
                        <BookOpen size={15} />
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[var(--text)] text-sm line-clamp-1">
                      {post.title}
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      /blog/{post.slug}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {post.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-alt)] border border-[var(--border)]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-muted)]">
                    {post.reading_time}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => void handleToggleFeatured(post)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        post.featured
                          ? 'bg-amber-50 text-amber-600 border-amber-300 dark:bg-amber-950/40'
                          : 'text-[var(--text-muted)] border-[var(--border)] hover:bg-[var(--bg-alt)]'
                      }`}
                      title={post.featured ? 'Featured post' : 'Click to feature'}
                    >
                      <Star size={15} className={post.featured ? 'fill-amber-500' : ''} />
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                        post.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg)] transition-colors"
                        title="View live article"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        onClick={() => handleOpenEdit(post)}
                        data-testid={`edit-blog-${post.id}`}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg)] transition-colors"
                        title="Edit article"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTargetId(post.id)}
                        data-testid={`delete-blog-${post.id}`}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 hover:bg-[var(--bg)] transition-colors"
                        title="Delete article"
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

      {/* Editor Modal */}
      {isModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-4xl w-full max-h-[92vh] overflow-y-auto bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)] rounded-lg hover:bg-[var(--bg-alt)]"
            >
              <X size={18} />
            </button>

            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--border)] pr-8">
              <div>
                <h3 className="font-heading font-extrabold text-xl text-[var(--text)]">
                  Edit Article
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Compose in Markdown with live preview and Supabase cover image upload.
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleSavePost(e)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPost.title}
                    onChange={(e) => {
                      const newTitle = e.target.value;
                      const autoSlug = newTitle
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)/g, '');
                      setEditingPost({
                        ...editingPost,
                        title: newTitle,
                        slug: editingPost.slug || autoSlug,
                      });
                    }}
                    placeholder="e.g. How I Built a Study Planner"
                    className="input-x text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    URL Slug (/blog/:slug)
                  </label>
                  <input
                    type="text"
                    value={editingPost.slug}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, slug: e.target.value.toLowerCase() })
                    }
                    placeholder="study-planner-python"
                    className="input-x text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Excerpt / Meta Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingPost.excerpt}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="input-x text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="input-x text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Reading Time
                  </label>
                  <input
                    type="text"
                    value={editingPost.reading_time}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, reading_time: e.target.value })
                    }
                    className="input-x text-sm font-mono"
                  />
                </div>
              </div>

              <FileUploadField
                label="Cover Image"
                helperText="Upload PNG/JPG/WebP cover art up to 5 MB."
                value={editingPost.cover_image}
                folder="blog"
                kind="image"
                onUploaded={(url) => setEditingPost({ ...editingPost, cover_image: url })}
              />

              {/* Markdown Editor with Tabs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                    Article Content (Markdown) *
                  </label>

                  <div className="flex items-center gap-1 bg-[var(--bg-alt)] p-1 rounded-lg border border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => setActiveTab('write')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors ${
                        activeTab === 'write'
                          ? 'bg-white dark:bg-[#141416] text-[var(--text)] shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Code size={13} />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors ${
                        activeTab === 'preview'
                          ? 'bg-white dark:bg-[#141416] text-[var(--text)] shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Eye size={13} />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {activeTab === 'write' ? (
                  <textarea
                    rows={12}
                    required
                    value={editingPost.content}
                    onChange={(e) => {
                      const newContent = e.target.value;
                      setEditingPost({
                        ...editingPost,
                        content: newContent,
                        reading_time: calculateReadingTime(newContent),
                      });
                    }}
                    className="input-x font-mono text-xs sm:text-sm resize-y leading-relaxed"
                  />
                ) : (
                  <div className="p-5 border border-[var(--border)] rounded-xl min-h-[300px] max-h-[420px] overflow-y-auto bg-[var(--bg-alt)]">
                    <MarkdownRenderer content={editingPost.content || '*No content yet.*'} />
                  </div>
                )}
              </div>

              {/* Featured & Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPost.featured}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[var(--accent)] rounded"
                  />
                  <span>Feature on Top Banner</span>
                </label>

                <div className="flex items-center gap-4">
                  <span className="text-xs text-[var(--text-muted)] font-mono">Status:</span>
                  {(['published', 'draft'] as ItemStatus[]).map((status) => (
                    <label key={status} className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="radio"
                        name="post_status"
                        checked={editingPost.status === status}
                        onChange={() => setEditingPost({ ...editingPost, status })}
                        className="accent-[var(--accent)]"
                      />
                      <span className="capitalize">{status}</span>
                    </label>
                  ))}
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
                  <span>{saving ? 'Saving...' : 'Save Article'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Article"
        message="Are you sure you want to permanently delete this note?"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
