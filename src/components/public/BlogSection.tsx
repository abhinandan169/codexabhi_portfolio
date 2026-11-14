import React from 'react';
import { Link } from 'react-router-dom';
import { BlogPost } from '../../types';
import { withCacheBust } from '../../lib/storage';
import { Clock, Calendar, ArrowRight, BookOpen } from 'lucide-react';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface BlogSectionProps {
  posts: BlogPost[];
}

export const BlogSection: React.FC<BlogSectionProps> = ({ posts }) => {
  const published = posts
    .filter((p) => p.status === 'published')
    .slice(0, 3);

  if (published.length === 0) return null;

  return (
    <section id="blog" data-testid="blog-section" className="section-y relative bg-[var(--bg)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">Blog &amp; Notes</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              My notes &amp; <span className="text-[var(--accent)]">articles.</span>
            </AnimatedSectionTitle>
          </div>

          <Link
            to="/blog"
            data-testid="view-all-blog-link"
            className="btn-secondary text-xs !py-2.5 !px-5 inline-flex items-center gap-2 self-start md:self-auto group"
          >
            <span>View All Notes</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 3 Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {published.map((post) => (
            <article
              key={post.id}
              data-testid={`blog-card-${post.id}`}
              className="card-soft overflow-hidden flex flex-col justify-between group bg-white dark:bg-[#141416] border border-[var(--border)]"
            >
              <div>
                {/* Cover Image */}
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
                  {post.featured && (
                    <div className="absolute top-3 left-3 bg-[var(--accent)] text-white px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider shadow-sm">
                      Featured
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-mono text-[var(--text-muted)] border border-[var(--border)] flex items-center gap-1 shadow-sm">
                    <Clock size={11} className="text-[var(--accent)]" />
                    <span>{post.reading_time}</span>
                  </div>
                </Link>

                {/* Article Info */}
                <div className="p-6">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {post.tags.slice(0, 3).map((tag) => (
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

              {/* Card Footer */}
              <div className="p-6 pt-0 flex items-center justify-between border-t border-[var(--border-soft)] mt-2">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono">
                  <Calendar size={12} />
                  <span>{post.published_at}</span>
                </div>

                <Link
                  to={`/blog/${post.slug}`}
                  data-testid={`read-article-${post.id}`}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 group/btn"
                >
                  <span>Read Article</span>
                  <ArrowRight size={13} className="group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
