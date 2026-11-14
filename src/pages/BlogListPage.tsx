import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, defaultProfile, defaultSocialLinks, defaultBlogPosts } from '../services/api';
import { BlogPost, Profile, SocialLink } from '../types';
import { withCacheBust } from '../lib/storage';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';
import { CustomCursor } from '../components/public/CustomCursor';
import { SEO } from '../components/common/SEO';
import {
  Search,
  Clock,
  Calendar,
  ArrowRight,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';

export const BlogListPage: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(defaultSocialLinks);
  const [posts, setPosts] = useState<BlogPost[]>(
    defaultBlogPosts.filter((p) => p.status === 'published')
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    void (async () => {
      try {
        const [p, sl, bp] = await Promise.all([
          api.getProfile(),
          api.getSocialLinks(),
          api.getBlogPosts(),
        ]);
        if (!active) return;
        setProfile(p);
        setSocialLinks(sl);
        setPosts(bp.filter((post) => post.status === 'published'));
      } catch (err) {
        console.warn('Could not load blog posts:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Collect all unique tags
  const allTags = ['All', ...Array.from(new Set(posts.flatMap((p) => p.tags)))];

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesTag = selectedTag === 'All' || post.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  const featuredPost = posts.find((p) => p.featured) || posts[0];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 selection:bg-[var(--accent)] selection:text-white flex flex-col justify-between">
      <SEO
        title="Engineering Notes & Architecture Deep Dives"
        description="Explorations in software design, Python, SQL, and web engineering."
        profile={profile}
        socialLinks={socialLinks}
      />
      <CustomCursor />
      <Navbar profile={profile} />

      <main className="pt-24 sm:pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1">
        {/* Top Breadcrumb */}
        <div className="mb-8">
          <Link
            to="/#home"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            <span>Return to Portfolio</span>
          </Link>
        </div>

        {/* Hero Header */}
        <div className="mb-12 max-w-3xl">
          <div className="mb-3">
            <span className="eyebrow-label">Engineering Publications</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-6xl font-extrabold text-[var(--text)] tracking-tight mb-4">
            Notes on <span className="text-[var(--accent)]">Systems & Code.</span>
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Technical write-ups, post-mortems, architectural patterns, and frontend philosophies documented from real-world production engineering.
          </p>
        </div>

        {/* Search & Tag Filter Bar */}
        <div className="card-soft p-4 bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl mb-12 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles by title, keywords, or topics..."
              className="input-x pl-10 text-xs sm:text-sm py-2.5 bg-white dark:bg-[#141416]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                  selectedTag === tag
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'bg-white dark:bg-[#141416] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {tag === 'All' ? 'All Topics' : `#${tag}`}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Post Card (if available and no active search) */}
        {featuredPost && !searchTerm && selectedTag === 'All' && (
          <div className="card-soft mb-12 overflow-hidden bg-white dark:bg-[#141416] border border-[var(--border)] rounded-3xl shadow-md group">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 lg:p-10">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="badge-red">Featured Publication</span>
                    <span className="text-xs font-mono text-[var(--text-muted)] flex items-center gap-1">
                      <Clock size={12} />
                      {featuredPost.reading_time}
                    </span>
                  </div>

                  <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[var(--text)] mb-4 tracking-tight leading-tight group-hover:text-[var(--accent)] transition-colors">
                    <Link to={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                  </h2>

                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-8">
                    {featuredPost.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded-md text-xs font-mono bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text)]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-soft)]">
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
                    <Calendar size={13} />
                    <span>Published {featuredPost.published_at}</span>
                  </div>

                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-2"
                  >
                    <span>Read Full Note</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[var(--border)] aspect-[16/10] bg-[var(--bg-alt)] flex items-center justify-center">
                {featuredPost.cover_image ? (
                  <img
                    src={withCacheBust(featuredPost.cover_image)}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] p-6">
                    <BookOpen size={32} className="text-[var(--accent)] opacity-80" />
                    <span className="text-xs font-mono">Featured Article</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              data-testid={`blog-post-card-${post.id}`}
              className="card-soft overflow-hidden flex flex-col justify-between group bg-white dark:bg-[#141416] border border-[var(--border)]"
            >
              <div>
                <Link
                  to={`/blog/${post.slug}`}
                  className="aspect-[16/9] w-full overflow-hidden block relative bg-[var(--bg-alt)] border-b border-[var(--border)]"
                >
                  {post.cover_image ? (
                    <img
                      src={withCacheBust(post.cover_image)}
                      alt={post.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
                      <BookOpen size={28} className="text-[var(--accent)] opacity-75" />
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-mono text-[var(--text-muted)] border border-[var(--border)] flex items-center gap-1 shadow-sm">
                    <Clock size={11} className="text-[var(--accent)]" />
                    <span>{post.reading_time}</span>
                  </div>
                </Link>

                <div className="p-6">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--text-muted)] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-heading font-bold text-lg sm:text-xl text-[var(--text)] mb-2.5 group-hover:text-[var(--accent)] transition-colors leading-snug line-clamp-2">
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3 mb-4">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between border-t border-[var(--border-soft)] mt-2">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono">
                  <Calendar size={12} />
                  <span>{post.published_at}</span>
                </div>

                <Link
                  to={`/blog/${post.slug}`}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 group/btn"
                >
                  <span>Read Article</span>
                  <ArrowRight size={13} className="group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-20 card-soft bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl">
            <BookOpen size={36} className="mx-auto text-[var(--text-muted)] mb-3" />
            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-1">
              No matching notes found
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              Try adjusting your query or resetting tag filters.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedTag('All');
              }}
              className="btn-secondary text-xs !py-2 !px-4"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      <Footer profile={profile} socialLinks={socialLinks} />
    </div>
  );
};
