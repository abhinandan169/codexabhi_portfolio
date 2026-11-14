import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, BookOpen, FolderGit2 } from 'lucide-react';
import { api, defaultProfile, defaultSocialLinks } from '../services/api';
import { Profile, SocialLink } from '../types';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';
import { SEO } from '../components/common/SEO';

export const NotFoundPage: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(defaultSocialLinks);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [p, s] = await Promise.all([api.getProfile(), api.getSocialLinks()]);
        if (!active) return;
        setProfile(p);
        setSocialLinks(s);
      } catch {
        // Keep defaults on 404 fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 flex flex-col justify-between selection:bg-[var(--accent)] selection:text-white">
      <SEO
        title="404 — Page Not Found"
        description="This page could not be found."
        profile={profile}
        socialLinks={socialLinks}
      />
      <Navbar profile={profile} />

      <main className="pt-28 pb-20 max-w-2xl mx-auto px-4 text-center my-auto">
        <div className="w-20 h-20 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center mx-auto mb-6 font-mono font-extrabold text-3xl shadow-sm border border-[var(--accent)]">
          404
        </div>

        <span className="eyebrow-label block mb-3">Page Not Found</span>

        <h1 className="font-heading font-extrabold text-3xl sm:text-5xl text-[var(--text)] tracking-tight mb-4">
          Oops, wrong page<span className="text-[var(--accent)]">.</span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-8 max-w-md mx-auto">
          The page you are looking for does not exist or may have been moved.
        </p>

        {/* Back to Home */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <Link
            to="/"
            data-testid="404-home-btn"
            className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-2"
          >
            <Home size={15} />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Helpful Links */}
        <div className="card-soft p-5 bg-[var(--bg-alt)] border border-[var(--border)] rounded-2xl text-left max-w-md mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-3">
            Quick Links
          </span>
          <div className="space-y-2 text-xs">
            <Link
              to="/#projects"
              className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--bg)] text-[var(--text)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <FolderGit2 size={14} className="text-[var(--accent)]" />
                <span className="font-semibold">Selected Work &amp; Projects</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">/#projects</span>
            </Link>

            <Link
              to="/blog"
              className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--bg)] text-[var(--text)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <BookOpen size={14} className="text-[var(--accent)]" />
                <span className="font-semibold">Notes &amp; Articles</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">/blog</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer profile={profile} socialLinks={socialLinks} />
    </div>
  );
};
