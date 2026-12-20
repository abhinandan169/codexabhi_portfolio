import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  ArrowUpRight,
  Moon,
  Sun,
  Monitor,
  Check,
  Code2,
  RotateCcw,
} from 'lucide-react';
import { Profile } from '../../types';
import {
  useTheme,
  VisitorMode,
  VisitorNightStyle,
} from '../../context/ThemeContext';
import { ACCENT_SWATCH_LIST, NIGHT_STYLE_THEMES, getContrastFg } from '../../lib/colors';
import { Magnetic } from '../common/MotionPrimitives';

interface NavbarProps {
  profile: Profile;
}

const NAV_ITEMS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Certificates', href: '#certificates', id: 'certificates' },
  { label: 'Education', href: '#education', id: 'education' },
  { label: 'Resume', href: '#resume', id: 'resume' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ profile }) => {
  const {
    theme,
    toggleDarkMode,
    visitorMode,
    visitorAccent,
    visitorNightStyle,
    resolvedIsDark,
    setVisitorMode,
    setVisitorAccent,
    setVisitorNightStyle,
    resetVisitorTheme,
  } = useTheme();

  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);

  const popoverRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const canCustomize = theme.allowVisitorCustomization !== false;
  const isEditorial = theme.designVariant === 'editorial';
  const initials = (profile.name || 'Abhinandan Kumar')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'AK';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemePopoverOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close theme popover on outside click
  useEffect(() => {
    if (!themePopoverOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(target)
      ) {
        setThemePopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [themePopoverOpen]);

  const isHome = typeof window !== 'undefined' && window.location.pathname === '/';
  const resolveHref = (href: string) => {
    if (href.startsWith('#')) {
      return isHome ? href : `/${href}`;
    }
    return href;
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = NAV_ITEMS.map((item) => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec && sec.offsetTop <= scrollPosition) {
          setActiveSection(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getNavBackground = () => {
    if (theme.navbarStyle === 'transparent' && !isScrolled) {
      return 'bg-transparent border-transparent';
    }
    if (theme.navbarStyle === 'solid') {
      return 'bg-[var(--bg)] border-b border-[var(--border)] shadow-sm';
    }
    return 'bg-[var(--bg)]/90 backdrop-blur-xl border-b border-[var(--border)] shadow-sm';
  };

  const handleThemeButtonClick = () => {
    if (!canCustomize) {
      toggleDarkMode();
    } else {
      setThemePopoverOpen((prev) => !prev);
    }
  };

  const nightStyleKeys: VisitorNightStyle[] = ['dark', 'github', 'nord', 'dracula'];

  const renderThemeControls = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-heading font-bold text-sm text-[var(--text)]">Theme</span>
        <button
          type="button"
          onClick={resetVisitorTheme}
          data-testid="visitor-theme-reset"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>
      </div>

      {/* Mode segmented control: Day | Night | Auto */}
      <div>
        <span className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
          Mode
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)]">
          {(
            [
              { key: 'day', label: 'Day', icon: <Sun size={14} /> },
              { key: 'night', label: 'Night', icon: <Moon size={14} /> },
              { key: 'auto', label: 'Auto', icon: <Monitor size={14} /> },
            ] as { key: VisitorMode; label: string; icon: React.ReactNode }[]
          ).map((item) => {
            const active = visitorMode === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setVisitorMode(item.key)}
                data-testid={`visitor-mode-${item.key}`}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[var(--bg)] text-[var(--text)] shadow-sm border border-[var(--border)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 15 Accent Color Swatches */}
      <div>
        <span className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
          Accent Color
        </span>
        <div className="grid grid-cols-5 gap-2">
          {ACCENT_SWATCH_LIST.map((swatch) => {
            const color = resolvedIsDark ? swatch.nightHex : swatch.dayHex;
            const fg = getContrastFg(color);
            const selected = visitorAccent === swatch.key;
            return (
              <button
                key={swatch.key}
                type="button"
                onClick={() => setVisitorAccent(swatch.key)}
                title={swatch.name}
                aria-label={`Select ${swatch.name} accent color`}
                data-testid={`visitor-accent-${swatch.key}`}
                className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                  selected ? 'ring-2 ring-offset-2 ring-[var(--text)] ring-offset-[var(--bg)]' : ''
                }`}
                style={{ backgroundColor: color, color: fg }}
              >
                {selected && <Check size={14} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Night Style chips (only visible in resolved Night mode) */}
      {resolvedIsDark && (
        <div>
          <span className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Night Style
          </span>
          <div className="grid grid-cols-2 gap-2">
            {nightStyleKeys.map((key) => {
              const ns = NIGHT_STYLE_THEMES[key];
              const active = visitorNightStyle === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setVisitorNightStyle(key)}
                  data-testid={`visitor-night-${key}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: ns.bg }}
                  />
                  <span>{ns.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <header className={`fixed top-0 left-0 right-0 h-16 z-50 transition-all duration-300 ${getNavBackground()}`}>
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Zone */}
        <a
          href={resolveHref('#home')}
          data-testid="navbar-logo"
          className="flex items-center gap-2.5 group shrink-0 focus-visible:outline-none"
        >
          {isEditorial ? (
            <span className="font-heading font-extrabold text-xl tracking-tight text-[var(--text)] whitespace-nowrap">
              {initials}
              <span className="text-[var(--accent)]">.</span>
            </span>
          ) : (
            <>
              <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200">
                <Code2 size={20} className="stroke-[2.2]" style={{ color: 'var(--accent-fg, #FFFFFF)' }} />
              </div>
              <span className="font-heading font-bold text-xl tracking-tight text-[var(--text)] whitespace-nowrap">
                {profile.name || 'Abhinandan'}
                <span className="text-[var(--accent)]">.</span>
              </span>
            </>
          )}
        </a>

        {/* Desktop Nav Links (Visible at >= 1100px) */}
        <nav
          aria-label="Main Navigation"
          data-testid="desktop-navbar-nav"
          className="hidden min-[1100px]:flex items-center gap-0.5 xl:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={resolveHref(item.href)}
                data-testid={`nav-link-${item.id}`}
                className={`relative px-2.5 xl:px-3 py-2 transition-colors whitespace-nowrap ${
                  isEditorial
                    ? 'font-mono text-[11px] uppercase tracking-[0.14em]'
                    : 'text-sm font-medium'
                } ${
                  isActive
                    ? 'text-[var(--accent-text)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-[var(--accent)] rounded-full transition-all duration-300 ${
                    isActive ? 'w-[20px] opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Right Action Zone (Only Day/Night toggle + Hire Me pill + mobile toggle) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 relative">
          {/* Theme Switcher Button */}
          <div className="relative">
            <button
              ref={toggleBtnRef}
              onClick={handleThemeButtonClick}
              data-testid="navbar-theme-toggle"
              aria-label={canCustomize ? 'Open theme settings' : 'Toggle day or night mode'}
              aria-expanded={canCustomize ? themePopoverOpen : undefined}
              className={`w-9 h-9 flex items-center justify-center border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] transition-colors ${
                isEditorial ? 'rounded-[2px]' : 'rounded-full'
              }`}
            >
              {resolvedIsDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Desktop Popover (>= sm) */}
            {canCustomize && themePopoverOpen && (
              <div
                ref={popoverRef}
                data-testid="visitor-theme-popover"
                className="hidden sm:block absolute right-0 mt-2.5 w-72 rounded-2xl p-4 bg-[var(--bg)] border border-[var(--border)] shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                {renderThemeControls()}
              </div>
            )}
          </div>

          {/* Hire Me CTA Button */}
          {!isEditorial && (
            <Magnetic>
              <a
                href={resolveHref('#contact')}
                data-testid="navbar-cta-hire"
                className="btn-primary text-xs !py-2 !px-3.5 sm:!px-4 shrink-0 shadow-sm"
              >
                <span>Hire Me</span>
                <ArrowUpRight size={14} />
              </a>
            </Magnetic>
          )}
          {isEditorial && (
            <a
              href={resolveHref('#contact')}
              data-testid="navbar-cta-hire"
              className="hidden min-[1100px]:inline-flex btn-primary !text-[11px] !py-2 !px-4 shrink-0"
            >
              <span>Work With Me</span>
              <ArrowUpRight size={13} />
            </a>
          )}

          {/* Mobile Hamburger / [ MENU ] Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="navbar-mobile-toggle"
            aria-label="Toggle navigation menu"
            className={
              isEditorial
                ? 'min-[1100px]:hidden px-2 py-1.5 font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-text)] hover:opacity-80 focus:outline-none shrink-0'
                : 'min-[1100px]:hidden p-2 rounded-xl text-[var(--text)] hover:bg-[var(--bg-alt)] border border-[var(--border)] focus:outline-none shrink-0'
            }
          >
            {isEditorial ? (
              <span>{mobileMenuOpen ? '[ CLOSE ]' : '[ MENU ]'}</span>
            ) : mobileMenuOpen ? (
              <X size={19} />
            ) : (
              <Menu size={19} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet for Theme Switcher (< sm) */}
      {canCustomize && themePopoverOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setThemePopoverOpen(false)}
            aria-hidden="true"
          />
          <div
            data-testid="visitor-theme-mobile-sheet"
            className="relative w-full rounded-t-3xl bg-[var(--bg)] border-t border-[var(--border)] p-5 pb-7 shadow-2xl animate-in slide-in-from-bottom-6 duration-200 z-10"
          >
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setThemePopoverOpen(false)}
                aria-label="Close theme menu"
                className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X size={18} />
              </button>
            </div>
            {renderThemeControls()}
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu (Visible below 1100px) */}
      {mobileMenuOpen && (
        <div
          data-testid="mobile-menu-drawer"
          className="min-[1100px]:hidden fixed inset-x-0 top-16 bg-[var(--bg)] border-b border-[var(--border)] shadow-2xl py-5 px-6 animate-in slide-in-from-top-4 duration-200 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={resolveHref(item.href)}
                onClick={() => setMobileMenuOpen(false)}
                data-testid={`mobile-nav-${item.id}`}
                className={`px-3 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${
                  activeSection === item.id
                    ? 'bg-[var(--accent-light)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>{item.label}</span>
                {activeSection === item.id && (
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                )}
              </a>
            ))}

            <div className="pt-3 border-t border-[var(--border-soft)]">
              <a
                href={resolveHref('#contact')}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full btn-primary text-xs !py-2.5 flex items-center justify-center gap-2"
              >
                <span>Hire Me</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
