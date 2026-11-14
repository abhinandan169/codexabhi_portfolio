import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Share2,
  Check,
} from 'lucide-react';
import { api, defaultProfile, defaultSocialLinks } from '../services/api';
import { BlogPost, Profile, SocialLink } from '../types';
import { withCacheBust } from '../lib/storage';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';
import { CustomCursor } from '../components/public/CustomCursor';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { SEO } from '../components/common/SEO';
import { toast } from 'sonner';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(defaultSocialLinks);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [nextPost, setNextPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(() => Boolean(slug));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;

    let active = true;

    void (async () => {
      setLoading(true);
      try {
        const [p, sl, posts] = await Promise.all([
          api.getProfile(),
          api.getSocialLinks(),
          api.getBlogPosts(),
        ]);
        if (!active) return;

        setProfile(p);
        setSocialLinks(sl);

        const allPosts = posts.filter((item) => item.status === 'published');
        const currentIndex = allPosts.findIndex((item) => item.slug === slug || item.id === slug);

        if (currentIndex !== -1) {
          const current = allPosts[currentIndex];
          setPost(current);
          const nextIndex = (currentIndex + 1) % allPosts.length;
          setNextPost(allPosts[nextIndex]);
        } else {
          setPost(null);
          setNextPost(null);
        }
      } catch (err) {
        console.warn('Could not load blog article:', err);
        if (active) setPost(null);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    if (!post) return;
    const shareData = {
      title: post.title,
      text: post.excerpt,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Article link shared!');
      } catch {
        // cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Article URL copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between">
        <Navbar profile={profile} />
        <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-28 pb-24 space-y-6 animate-pulse flex-1">
          <div className="h-4 w-32 rounded bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="h-12 w-3/4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="h-6 w-2/3 rounded bg-[var(--bg-alt)] border border-[var(--border)]" />
          <div className="h-72 w-full rounded-2xl bg-[var(--bg-alt)] border border-[var(--border)]" />
        </main>
        <Footer profile={profile} socialLinks={socialLinks} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between">
        <SEO title="Article Not Found" profile={profile} socialLinks={socialLinks} />
        <Navbar profile={profile} />
        <div className="max-w-xl mx-auto text-center px-4 py-36">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center mx-auto mb-4 font-bold text-2xl font-mono">
            404
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-[var(--text)] mb-3">
            Article Not Found
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            The engineering article you requested does not exist or may have been drafted.
          </p>
          <Link to="/blog" className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Return to Engineering Notes</span>
          </Link>
        </div>
        <Footer profile={profile} socialLinks={socialLinks} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 selection:bg-[var(--accent)] selection:text-white flex flex-col justify-between">
      <SEO
        title={post.title}
        description={post.excerpt}
        image={post.cover_image ? withCacheBust(post.cover_image) : undefined}
        type="article"
        profile={profile}
        socialLinks={socialLinks}
        articleMeta={{
          publishedTime: post.published_at,
          author: post.author.name,
          tags: post.tags,
        }}
      />
      <CustomCursor />
      <Navbar profile={profile} />

      <main className="pt-24 sm:pt-32 pb-24 flex-1">
        {/* Breadcrumb Strip */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-8">
          <div className="flex items-center justify-between">
            <Link
              to="/blog"
              data-testid="back-to-blog-link"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to All Notes</span>
            </Link>

            <button
              onClick={handleShare}
              data-testid="share-post-btn"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)] rounded-full px-3 py-1 bg-[var(--bg-alt)] transition-colors"
            >
              {copied ? <Check size={13} className="text-emerald-500" /> : <Share2 size={13} />}
              <span>{copied ? 'Copied' : 'Share Note'}</span>
            </button>
          </div>
        </div>

        {/* Article Header */}
        <article className="max-w-4xl mx-auto px-4 sm:px-6">
          <header className="mb-10">
            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-[var(--accent-light)] text-[var(--accent)]"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1
              data-testid="post-title"
              className="font-heading text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-[var(--text)] tracking-tight leading-[1.12] mb-6"
            >
              {post.title}
            </h1>

            <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed mb-8">
              {post.excerpt}
            </p>

            {/* Author and Date Meta Bar */}
            <div className="card-soft p-4 sm:p-5 bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {post.author.avatar || profile.photo ? (
                  <img
                    src={withCacheBust(post.author.avatar || profile.photo)}
                    alt={post.author.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-[var(--accent)]"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[var(--accent)] text-white flex items-center justify-center font-bold text-sm border-2 border-[var(--accent)]">
                    {(post.author.name || 'AK').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="font-bold text-sm text-[var(--text)]">
                    {post.author.name}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {post.author.role}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  <span>{post.published_at}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[var(--accent)] font-semibold">
                  <Clock size={13} />
                  <span>{post.reading_time}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Hero Cover Image */}
          {post.cover_image && (
            <div className="rounded-2xl overflow-hidden border border-[var(--border)] mb-12 shadow-md bg-[var(--bg-alt)]">
              <img
                src={withCacheBust(post.cover_image)}
                alt={post.title}
                className="w-full h-auto max-h-[500px] object-cover"
              />
            </div>
          )}

          {/* Markdown Body */}
          <div className="py-2">
            <MarkdownRenderer content={post.content} />
          </div>

          {/* Bottom Share & Feedback Strip */}
          <div className="mt-16 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[var(--text-muted)] font-mono">
              Written and shared cleanly.
            </div>

            <button
              onClick={handleShare}
              className="btn-secondary text-xs !py-2 !px-4 inline-flex items-center gap-2"
            >
              <Share2 size={14} />
              <span>Share this Article</span>
            </button>
          </div>

          {/* Next Article Navigation Card */}
          {nextPost && (
            <div className="mt-12 p-6 sm:p-8 card-soft bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.15em] text-[var(--accent)] font-semibold block mb-1">
                  Next Engineering Publication
                </span>
                <h4 className="font-heading font-bold text-lg text-[var(--text)] line-clamp-1">
                  {nextPost.title}
                </h4>
                <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2 max-w-lg">
                  {nextPost.excerpt}
                </p>
              </div>

              <Link
                to={`/blog/${nextPost.slug}`}
                className="btn-primary text-xs !py-2.5 !px-5 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <span>Read Next</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </article>
      </main>

      <Footer profile={profile} socialLinks={socialLinks} />
    </div>
  );
};
