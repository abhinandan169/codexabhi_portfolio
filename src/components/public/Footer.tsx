import React from 'react';
import { Profile, SocialLink } from '../../types';
import {
  Code2,
  Github,
  Linkedin,
  Twitter,
  MessageCircle,
  Mail,
  Code,
  Terminal,
  Award,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface FooterProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

export const Footer: React.FC<FooterProps> = ({ profile, socialLinks }) => {
  const { theme } = useTheme();
  const isEditorial = theme.designVariant === 'editorial';
  const firstName = (profile.name || 'Abhinandan').trim().split(' ')[0];
  const initials =
    (profile.name || 'Abhinandan Kumar')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'AK';
  const tagline =
    profile.footer_tagline ||
    'BCA student & aspiring Software Engineer building clean Python and web projects.';

  const enabledLinks = socialLinks.filter((s) => s.enabled && (s.url || s.platform === 'email'));

  const getSocialHref = (link: SocialLink) => {
    if (link.platform === 'email') {
      const emailAddr = (link.url || '').replace(/^mailto:/i, '').trim() || profile.email;
      if (!emailAddr) return '#contact';
      return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddr)}`;
    }
    return link.url;
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'github':
        return <Github size={18} />;
      case 'linkedin':
        return <Linkedin size={18} />;
      case 'twitter':
        return <Twitter size={18} />;
      case 'whatsapp':
        return <MessageCircle size={18} />;
      case 'email':
        return <Mail size={18} />;
      case 'leetcode':
        return <Code size={18} />;
      case 'codeforces':
        return <Terminal size={18} />;
      case 'hackerrank':
        return <Award size={18} />;
      default:
        return <ExternalLink size={18} />;
    }
  };

  const quickLinks = [
    { label: 'About', href: '/#about' },
    { label: 'Skills', href: '/#skills' },
    { label: 'Projects', href: '/#projects' },
    { label: 'Certificates', href: '/#certificates' },
    { label: 'Education', href: '/#education' },
    { label: 'Contact', href: '/#contact' },
  ];

  return (
    <footer
      data-testid="portfolio-footer"
      className={`text-sm border-t ${
        isEditorial
          ? 'bg-[#0E0D0B] text-[#A69E93] border-[#2A2622] py-14'
          : 'bg-[#111111] text-gray-400 border-white/10 py-12'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Logo + Name + Tagline */}
          <div>
            <a href="/#home" className="inline-flex items-center gap-2.5 mb-3">
              {isEditorial ? (
                <span className="font-heading font-extrabold text-2xl text-[#F6F2EA] tracking-tight">
                  {initials}
                  <span className="text-[var(--accent)]">.</span>
                </span>
              ) : (
                <>
                  <div className="w-9 h-9 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shadow-sm">
                    <Code2 size={20} className="text-white stroke-[2.2]" />
                  </div>
                  <span className="font-heading font-bold text-xl text-white tracking-tight">
                    {firstName}
                    <span className="text-[var(--accent)]">.</span>
                  </span>
                </>
              )}
            </a>
            <p className={`text-sm leading-relaxed max-w-xs ${isEditorial ? 'text-[#A69E93]' : 'text-gray-400'}`}>
              {tagline}
            </p>
          </div>

          {/* Column 2: Quick Links (2-column link grid) */}
          <div>
            <h3
              className={
                isEditorial
                  ? 'font-mono text-[11px] uppercase tracking-[0.2em] text-[#F6F2EA] mb-4'
                  : 'font-heading font-bold text-white text-base mb-4'
              }
            >
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 max-w-xs">
              {quickLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`hover:text-[var(--accent)] transition-colors ${
                    isEditorial
                      ? 'font-mono text-[11px] uppercase tracking-[0.14em] text-[#A69E93]'
                      : 'text-sm text-gray-400'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Column 3: Connect (ALL enabled social links as square icon buttons) */}
          <div>
            <h3
              className={
                isEditorial
                  ? 'font-mono text-[11px] uppercase tracking-[0.2em] text-[#F6F2EA] mb-4'
                  : 'font-heading font-bold text-white text-base mb-4'
              }
            >
              Connect
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {enabledLinks.map((link) => {
                const href = getSocialHref(link);
                return (
                  <a
                    key={link.id}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    title={link.label}
                    aria-label={link.label}
                    data-testid={`footer-social-${link.platform}`}
                    className={`w-10 h-10 flex items-center justify-center transition-colors ${
                      isEditorial
                        ? 'rounded-[2px] border border-[#2A2622] bg-[#161412] text-[#F6F2EA] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                        : 'rounded-xl bg-white/5 text-white hover:bg-[var(--accent)]'
                    }`}
                  >
                    {getSocialIcon(link.platform)}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <div>
            © {new Date().getFullYear()} {profile.name || 'Abhinandan Kumar'}. All rights reserved.
          </div>
          <div className="flex items-center gap-1.5">
            <span>Made with</span>
            <Heart
              size={14}
              className="text-[var(--accent)] fill-[var(--accent)] inline-block shrink-0"
              aria-label="love"
            />
            <span>and clean code.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
