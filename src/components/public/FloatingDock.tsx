import React, { useState, useEffect } from 'react';
import { MessageCircle, Github, Linkedin, Mail, Twitter, Code2, X, Sparkles } from 'lucide-react';
import { SocialLink, WidgetSettings } from '../../types';

interface FloatingDockProps {
  socialLinks: SocialLink[];
  widgets: WidgetSettings;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({ socialLinks, widgets }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showLiveInfo, setShowLiveInfo] = useState(true);
  const [isCompactPill, setIsCompactPill] = useState(false);

  // Shrink bottom-right status card into a small pill after 5 seconds so it stays out of the way
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsCompactPill(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'github':
        return <Github size={20} />;
      case 'linkedin':
        return <Linkedin size={20} />;
      case 'twitter':
        return <Twitter size={20} />;
      case 'email':
        return <Mail size={20} />;
      case 'leetcode':
        return <Code2 size={20} />;
      default:
        return <Sparkles size={20} />;
    }
  };

  const whatsappLink = socialLinks.find((s) => s.platform === 'whatsapp')?.url || 'https://wa.me/';
  const otherLinks = socialLinks.filter((s) => s.platform !== 'whatsapp' && s.enabled);

  return (
    <>
      {/* Floating Action Button (bottom-left) */}
      <div
        className="fixed bottom-6 left-6 z-40 flex flex-col-reverse items-center gap-3"
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        {/* Main WhatsApp Green Button */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="floating-whatsapp-btn"
          aria-label="Contact via WhatsApp"
          className="w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300"
        >
          <MessageCircle size={24} className="fill-white/20" />
        </a>

        {/* Expanded Social Icons */}
        <div
          className={`flex flex-col-reverse items-center gap-2.5 transition-all duration-300 ${
            isExpanded ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          {otherLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`dock-link-${link.platform}`}
              aria-label={link.label}
              className="w-10 h-10 rounded-full bg-white dark:bg-[#1A1A1E] text-[var(--accent)] border border-[var(--border)] flex items-center justify-center shadow-md hover:bg-[var(--accent)] hover:text-white hover:scale-110 active:scale-95 transition-all duration-200 group relative"
            >
              {getPlatformIcon(link.platform)}
              <span className="absolute left-12 px-2.5 py-1 rounded-md bg-[#111111] text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-md">
                {link.label}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Floating Live Info Card (bottom-right, hidden on phones, shrinks to small pill after 5s) */}
      {widgets.liveInfoDismissible && showLiveInfo && (
        <aside
          aria-label="Availability status"
          data-testid="live-info-card"
          className={`hidden sm:block fixed bottom-6 right-6 z-30 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md border border-[var(--border)] shadow-xl transition-all duration-500 ${
            isCompactPill
              ? 'rounded-full px-3.5 py-1.5'
              : 'card-soft p-3.5 max-w-xs'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              {widgets.liveInfoOnline && (
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              )}
              <span className="text-xs font-semibold text-[var(--text)] tracking-tight whitespace-nowrap">
                {widgets.liveInfoOnline ? 'Available for Hire' : 'Open to Work'}
              </span>
            </div>

            {!isCompactPill && (
              <button
                onClick={() => setShowLiveInfo(false)}
                data-testid="dismiss-live-info"
                aria-label="Close status card"
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5 rounded transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {!isCompactPill && (
            <p className="text-[11px] text-[var(--text-muted)] font-mono truncate mt-1.5">
              Updated: {widgets.liveInfoLastUpdated}
            </p>
          )}
        </aside>
      )}
    </>
  );
};
