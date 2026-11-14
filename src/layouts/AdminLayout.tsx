import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Bell,
  User,
  Cpu,
  FolderGit2,
  BookOpen,
  Briefcase,
  Award,
  GraduationCap,
  MessageCircle,
  Trophy,
  FileText,
  Share2,
  Inbox,
  Image,
  Palette,
  Eye,
  Globe,
  Terminal,
  Database,
  History,
  Settings,
  LogOut,
  ExternalLink,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Code2,
  AlertCircle,
  Loader2,
  Activity,
  RefreshCw,
} from 'lucide-react';
import {
  api,
  defaultProfile,
  defaultAbout,
  defaultSections,
  defaultSeo,
  defaultWidgets,
  defaultAnalytics,
} from '../services/api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

// Tabs
import { DashboardOverview } from '../pages/admin/tabs/DashboardOverview';
import { AnalyticsView } from '../pages/admin/tabs/AnalyticsView';
import { NotificationsView } from '../pages/admin/tabs/NotificationsView';
import { ProfileHeroManager } from '../pages/admin/tabs/ProfileHeroManager';
import { AboutManager } from '../pages/admin/tabs/AboutManager';
import { SkillsManager } from '../pages/admin/tabs/SkillsManager';
import { TechStackManager } from '../pages/admin/tabs/TechStackManager';
import { CodingProfilesManager } from '../pages/admin/tabs/CodingProfilesManager';
import { ProjectsManager } from '../pages/admin/tabs/ProjectsManager';
import { BlogManager } from '../pages/admin/tabs/BlogManager';
import { ExperienceManager } from '../pages/admin/tabs/ExperienceManager';
import { CertificatesManager } from '../pages/admin/tabs/CertificatesManager';
import { EducationManager } from '../pages/admin/tabs/EducationManager';
import { TestimonialsManager } from '../pages/admin/tabs/TestimonialsManager';
import { CountersManager } from '../pages/admin/tabs/CountersManager';
import { ResumeManager } from '../pages/admin/tabs/ResumeManager';
import { SocialLinksManager } from '../pages/admin/tabs/SocialLinksManager';
import { MessagesManager } from '../pages/admin/tabs/MessagesManager';
import { MediaLibrary } from '../pages/admin/tabs/MediaLibrary';
import { AppearanceManager } from '../pages/admin/tabs/AppearanceManager';
import { SectionVisibilityManager } from '../pages/admin/tabs/SectionVisibilityManager';
import { SeoManager } from '../pages/admin/tabs/SeoManager';
import { WidgetsManager } from '../pages/admin/tabs/WidgetsManager';
import { BackupRestore } from '../pages/admin/tabs/BackupRestore';
import { ActivityLogView } from '../pages/admin/tabs/ActivityLogView';
import { SettingsView } from '../pages/admin/tabs/SettingsView';
import { SystemCheckView } from '../pages/admin/tabs/SystemCheckView';

interface NavGroup {
  label: string;
  items: { id: string; label: string; icon: React.ReactNode; badge?: number }[];
}

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleDarkMode } = useTheme();

  // Enforce noindex, nofollow on all admin routes
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    const original = meta.getAttribute('content');
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (created && meta && meta.parentNode) {
        meta.parentNode.removeChild(meta);
      } else if (meta && original) {
        meta.setAttribute('content', original);
      } else if (meta) {
        meta.removeAttribute('content');
      }
    };
  }, []);

  const [activeTab, setActiveTab] = useState<string>('overview');
  const effectiveTab = location.pathname.endsWith('/system-check') ? 'system_check' : activeTab;

  // Auth & initial loading states
  const [authChecking, setAuthChecking] = useState(() => isSupabaseConfigured);
  const [loadingData, setLoadingData] = useState(() => isSupabaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(() =>
    isSupabaseConfigured ? null : 'Backend not connected. Add your Supabase keys.'
  );
  const [sessionEmail, setSessionEmail] = useState<string>('');

  // Data states
  const [profile, setProfile] = useState(defaultProfile);
  const [aboutData, setAboutData] = useState(defaultAbout);
  const [skills, setSkills] = useState<Awaited<ReturnType<typeof api.getSkills>>>([]);
  const [techStack, setTechStack] = useState<Awaited<ReturnType<typeof api.getTechStack>>>([]);
  const [currentlyLearning, setCurrentlyLearning] = useState<string[]>([]);
  const [codingProfiles, setCodingProfiles] = useState<Awaited<ReturnType<typeof api.getCodingProfiles>>>([]);
  const [projects, setProjects] = useState<Awaited<ReturnType<typeof api.getProjects>>>([]);
  const [blogPosts, setBlogPosts] = useState<Awaited<ReturnType<typeof api.getBlogPosts>>>([]);
  const [experience, setExperience] = useState<Awaited<ReturnType<typeof api.getExperience>>>([]);
  const [certificates, setCertificates] = useState<Awaited<ReturnType<typeof api.getCertificates>>>([]);
  const [education, setEducation] = useState<Awaited<ReturnType<typeof api.getEducation>>>([]);
  const [testimonials, setTestimonials] = useState<Awaited<ReturnType<typeof api.getTestimonials>>>([]);
  const [counters, setCounters] = useState<Awaited<ReturnType<typeof api.getCounters>>>([]);
  const [socialLinks, setSocialLinks] = useState<Awaited<ReturnType<typeof api.getSocialLinks>>>([]);
  const [messages, setMessages] = useState<Awaited<ReturnType<typeof api.getMessages>>>([]);
  const [notifications, setNotifications] = useState<Awaited<ReturnType<typeof api.getNotifications>>>([]);
  const [media, setMedia] = useState<Awaited<ReturnType<typeof api.getMedia>>>([]);
  const [sections, setSections] = useState(defaultSections);
  const [seo, setSeo] = useState(defaultSeo);
  const [widgets, setWidgets] = useState(defaultWidgets);
  const [analytics, setAnalytics] = useState(defaultAnalytics);
  const [activityLogs, setActivityLogs] = useState<Awaited<ReturnType<typeof api.getActivityLogs>>>([]);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const refreshAllData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadError('Backend not connected. Add your Supabase keys.');
      setLoadingData(false);
      return;
    }
    setLoadingData(true);
    setLoadError(null);
    try {
      const [
        p,
        ab,
        sk,
        ts,
        cl,
        cp,
        pr,
        bp,
        ex,
        ce,
        ed,
        tm,
        ct,
        sl,
        ms,
        nt,
        md,
        sc,
        se,
        wg,
        an,
        al,
      ] = await Promise.all([
        api.getProfile(),
        api.getAbout(),
        api.getSkills(),
        api.getTechStack(),
        api.getCurrentlyLearning(),
        api.getCodingProfiles(),
        api.getProjects(),
        api.getBlogPosts(),
        api.getExperience(),
        api.getCertificates(),
        api.getEducation(),
        api.getTestimonials(),
        api.getCounters(),
        api.getSocialLinks(),
        api.getMessages(),
        api.getNotifications(),
        api.getMedia(),
        api.getSectionVisibility(),
        api.getSeo(),
        api.getWidgets(),
        api.getAnalytics(),
        api.getActivityLogs(),
      ]);

      setProfile(p);
      setAboutData(ab);
      setSkills(sk);
      setTechStack(ts);
      setCurrentlyLearning(cl);
      setCodingProfiles(cp);
      setProjects(pr);
      setBlogPosts(bp);
      setExperience(ex);
      setCertificates(ce);
      setEducation(ed);
      setTestimonials(tm);
      setCounters(ct);
      setSocialLinks(sl);
      setMessages(ms);
      setNotifications(nt);
      setMedia(md);
      setSections(sc);
      setSeo(se);
      setWidgets(wg);
      setAnalytics(an);
      setActivityLogs(al);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load CMS data from Supabase.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Verify real Supabase session & subscribe to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let mounted = true;
    const redirectTarget = encodeURIComponent(`${location.pathname}${location.search}`);
    const loginPath = `/admin/login?redirect=${redirectTarget}`;

    const initAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (!data.session) {
        navigate(loginPath, { replace: true });
        return;
      }
      setSessionEmail(data.session.user.email || '');
      setAuthChecking(false);
      await refreshAllData();
    };
    void initAuth();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate(loginPath, { replace: true });
      } else {
        setSessionEmail(session.user.email || '');
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate, refreshAllData, location.pathname, location.search]);

  // Global search shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
    if (tabId === 'system_check' && location.pathname !== '/admin/system-check') {
      navigate('/admin/system-check');
    } else if (tabId !== 'system_check' && location.pathname === '/admin/system-check') {
      navigate('/admin');
    }
  };

  const handleLogout = async () => {
    await api.logout();
    toast.success('Signed out of admin dashboard.');
    navigate('/admin/login');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[var(--bg-alt)] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--accent)]" />
        <span className="text-xs font-mono text-[var(--text-muted)]">Verifying admin session...</span>
      </div>
    );
  }

  const unreadMessagesCount = messages.filter((m) => !m.read).length;
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const NAV_GROUPS: NavGroup[] = [
    {
      label: 'DASHBOARD',
      items: [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
        { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={17} /> },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: <Bell size={17} />,
          badge: unreadNotifsCount > 0 ? unreadNotifsCount : undefined,
        },
      ],
    },
    {
      label: 'CONTENT',
      items: [
        { id: 'profile', label: 'Profile & Hero', icon: <User size={17} /> },
        { id: 'about', label: 'About', icon: <User size={17} /> },
        { id: 'skills', label: 'Skills', icon: <Cpu size={17} /> },
        { id: 'tech_stack', label: 'Tech Stack', icon: <Terminal size={17} /> },
        { id: 'coding_profiles', label: 'Coding Profiles', icon: <Code2 size={17} /> },
        { id: 'projects', label: 'Projects', icon: <FolderGit2 size={17} /> },
        { id: 'blog', label: 'Blog & Notes', icon: <BookOpen size={17} /> },
        { id: 'experience', label: 'Experience', icon: <Briefcase size={17} /> },
        { id: 'certificates', label: 'Certificates', icon: <Award size={17} /> },
        { id: 'education', label: 'Education', icon: <GraduationCap size={17} /> },
        { id: 'testimonials', label: 'Testimonials', icon: <MessageCircle size={17} /> },
        { id: 'counters', label: 'Counters', icon: <Trophy size={17} /> },
        { id: 'resume', label: 'Resume', icon: <FileText size={17} /> },
        { id: 'social', label: 'Social Links', icon: <Share2 size={17} /> },
        {
          id: 'messages',
          label: 'Messages',
          icon: <Inbox size={17} />,
          badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
        },
      ],
    },
    {
      label: 'SITE',
      items: [
        { id: 'media', label: 'Media Library', icon: <Image size={17} /> },
        { id: 'appearance', label: 'Appearance', icon: <Palette size={17} /> },
        { id: 'visibility', label: 'Section Visibility', icon: <Eye size={17} /> },
        { id: 'seo', label: 'SEO & Sharing', icon: <Globe size={17} /> },
      ],
    },
    {
      label: 'WIDGETS',
      items: [{ id: 'widgets', label: 'GitHub & Live Info', icon: <Terminal size={17} /> }],
    },
    {
      label: 'SYSTEM',
      items: [
        { id: 'system_check', label: 'System Check', icon: <Activity size={17} /> },
        { id: 'backup', label: 'Backup & Restore', icon: <Database size={17} /> },
        { id: 'activity', label: 'Activity Log', icon: <History size={17} /> },
        { id: 'settings', label: 'Settings', icon: <Settings size={17} /> },
      ],
    },
  ];

  const allSearchableItems = NAV_GROUPS.flatMap((g) => g.items);
  const searchResults = allSearchableItems.filter((i) =>
    i.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-[var(--bg-alt)] text-[var(--text)] overflow-hidden transition-colors duration-200">
      {/* Sidebar */}
      <aside
        data-testid="admin-sidebar"
        className={`w-64 bg-white dark:bg-[#141416] border-r border-[var(--border)] flex flex-col justify-between shrink-0 transition-transform duration-200 z-40 fixed inset-y-0 left-0 lg:static ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="h-16 px-6 border-b border-[var(--border)] flex items-center justify-between shrink-0">
            <Link to="/admin" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-sm">
                <Code2 size={18} className="stroke-[2.2]" style={{ color: 'var(--accent-fg, #FFFFFF)' }} />
              </div>
              <div className="font-heading font-extrabold text-base tracking-tight text-[var(--text)]">
                Admin Panel
              </div>
            </Link>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] font-semibold mb-1">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const isActive = effectiveTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      data-testid={`admin-tab-${item.id}`}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[var(--accent-light)] text-[var(--accent-text)] font-semibold shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className="w-4 h-4 rounded-full bg-[var(--accent)] text-[10px] font-mono flex items-center justify-center font-bold"
                          style={{ color: 'var(--accent-fg, #FFFFFF)' }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[var(--border)] shrink-0 space-y-2">
            <Link
              to="/"
              target="_blank"
              data-testid="admin-view-site-btn"
              className="w-full btn-secondary text-xs !py-2 !px-3 justify-between"
            >
              <span>View Public Portfolio</span>
              <ExternalLink size={14} />
            </Link>

            <button
              onClick={handleLogout}
              data-testid="admin-logout-btn"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Missing Backend Env Banner */}
        {!isSupabaseConfigured && (
          <div
            data-testid="admin-missing-keys-banner"
            className="bg-rose-600 text-white px-4 py-2.5 text-xs flex items-center justify-center gap-2 font-semibold shrink-0"
          >
            <AlertCircle size={15} />
            <span>Backend not connected. Add your Supabase keys.</span>
          </div>
        )}

        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-[#141416] border-b border-[var(--border)] px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[var(--border)] text-[var(--text)]"
            >
              <Menu size={18} />
            </button>

            <button
              onClick={() => setSearchModalOpen(true)}
              data-testid="admin-global-search-trigger"
              className="hidden sm:flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-xs text-[var(--text-muted)] hover:border-[var(--text-muted)] transition-colors w-64"
            >
              <Search size={14} />
              <span>Search CMS tabs...</span>
              <span className="ml-auto text-[10px] font-mono border border-[var(--border)] rounded px-1.5 py-0.5">
                ⌘K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Real Connection Indicator */}
            <div
              className={`hidden sm:flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                isSupabaseConfigured && !loadError
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50'
                  : 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSupabaseConfigured && !loadError ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span>{isSupabaseConfigured && !loadError ? 'Supabase Connected' : 'Not Connected'}</span>
            </div>

            <button
              type="button"
              onClick={() => void refreshAllData()}
              title="Refresh data from Supabase"
              aria-label="Refresh CMS data"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)]"
            >
              <RefreshCw size={15} className={loadingData ? 'animate-spin' : ''} />
            </button>

            <button
              onClick={toggleDarkMode}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)]"
            >
              {theme.isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                data-testid="admin-notif-bell"
                className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] relative"
              >
                <Bell size={16} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--accent)]" />
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 card-soft bg-white dark:bg-[#141416] border border-[var(--border)] shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-soft)]">
                    <span className="text-xs font-bold text-[var(--text)]">Notifications</span>
                    <button
                      onClick={() => {
                        handleSelectTab('notifications');
                        setNotifDropdownOpen(false);
                      }}
                      className="text-[11px] text-[var(--accent-text)] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="text-xs text-[var(--text-muted)] py-3 text-center">No notifications yet.</div>
                    ) : (
                      notifications.slice(0, 3).map((n) => (
                        <div key={n.id} className="text-xs p-2 rounded-lg bg-[var(--bg-alt)]">
                          <div className="font-semibold text-[var(--text)] truncate">{n.title}</div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div
              title={sessionEmail || profile.name}
              className="flex items-center gap-2 pl-2 border-l border-[var(--border)]"
            >
              <div className="w-8 h-8 rounded-full bg-[var(--accent-light)] text-[var(--accent-text)] font-bold text-xs flex items-center justify-center border border-[var(--accent)]">
                {(profile.name || 'AK')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Tab Content Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto">
            {loadError && effectiveTab !== 'system_check' && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{loadError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('system_check')}
                  className="btn-secondary text-xs !py-1.5 !px-3 shrink-0"
                >
                  Open System Check
                </button>
              </div>
            )}

            {loadingData ? (
              <div className="space-y-4">
                <div className="h-10 w-64 rounded-xl skeleton-shimmer" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="h-32 rounded-2xl skeleton-shimmer" />
                  <div className="h-32 rounded-2xl skeleton-shimmer" />
                  <div className="h-32 rounded-2xl skeleton-shimmer" />
                </div>
                <div className="h-64 rounded-2xl skeleton-shimmer" />
              </div>
            ) : (
              <>
                {effectiveTab === 'overview' && (
                  <DashboardOverview
                    analytics={analytics}
                    messages={messages}
                    activityLogs={activityLogs}
                    setActiveTab={handleSelectTab}
                  />
                )}
                {effectiveTab === 'analytics' && <AnalyticsView analytics={analytics} />}
                {effectiveTab === 'notifications' && (
                  <NotificationsView
                    notifications={notifications}
                    onUpdate={(updated) => setNotifications(updated)}
                  />
                )}
                {effectiveTab === 'profile' && (
                  <ProfileHeroManager
                    initialProfile={profile}
                    onUpdate={(updated) => setProfile(updated)}
                  />
                )}
                {effectiveTab === 'about' && (
                  <AboutManager
                    initialAbout={aboutData}
                    onUpdate={(updated) => setAboutData(updated)}
                  />
                )}
                {effectiveTab === 'skills' && (
                  <SkillsManager skills={skills} onUpdate={(updated) => setSkills(updated)} />
                )}
                {effectiveTab === 'tech_stack' && (
                  <TechStackManager
                    items={techStack}
                    currentlyLearning={currentlyLearning}
                    onUpdateItems={(updated) => setTechStack(updated)}
                    onUpdateLearning={(updated) => setCurrentlyLearning(updated)}
                  />
                )}
                {effectiveTab === 'coding_profiles' && (
                  <CodingProfilesManager
                    profiles={codingProfiles}
                    onUpdate={(updated) => setCodingProfiles(updated)}
                  />
                )}
                {effectiveTab === 'projects' && (
                  <ProjectsManager
                    projects={projects}
                    onUpdate={(updated) => setProjects(updated)}
                  />
                )}
                {effectiveTab === 'blog' && (
                  <BlogManager posts={blogPosts} onUpdate={(updated) => setBlogPosts(updated)} />
                )}
                {effectiveTab === 'experience' && (
                  <ExperienceManager
                    experience={experience}
                    onUpdate={(updated) => setExperience(updated)}
                  />
                )}
                {effectiveTab === 'certificates' && (
                  <CertificatesManager
                    certificates={certificates}
                    onUpdate={(updated) => setCertificates(updated)}
                  />
                )}
                {effectiveTab === 'education' && (
                  <EducationManager
                    education={education}
                    onUpdate={(updated) => setEducation(updated)}
                  />
                )}
                {effectiveTab === 'testimonials' && (
                  <TestimonialsManager
                    testimonials={testimonials}
                    onUpdate={(updated) => setTestimonials(updated)}
                  />
                )}
                {effectiveTab === 'counters' && (
                  <CountersManager
                    counters={counters}
                    onUpdate={(updated) => setCounters(updated)}
                  />
                )}
                {effectiveTab === 'resume' && (
                  <ResumeManager
                    profile={profile}
                    analytics={analytics}
                    onUpdate={(updated) => setProfile(updated)}
                  />
                )}
                {effectiveTab === 'social' && (
                  <SocialLinksManager
                    socialLinks={socialLinks}
                    onUpdate={(updated) => setSocialLinks(updated)}
                  />
                )}
                {effectiveTab === 'messages' && (
                  <MessagesManager
                    messages={messages}
                    onUpdate={(updated) => setMessages(updated)}
                  />
                )}
                {effectiveTab === 'media' && (
                  <MediaLibrary media={media} onUpdate={(updated) => setMedia(updated)} />
                )}
                {effectiveTab === 'appearance' && <AppearanceManager />}
                {effectiveTab === 'visibility' && (
                  <SectionVisibilityManager
                    sections={sections}
                    onUpdate={(updated) => setSections(updated)}
                  />
                )}
                {effectiveTab === 'seo' && <SeoManager seo={seo} onUpdate={(updated) => setSeo(updated)} />}
                {effectiveTab === 'widgets' && (
                  <WidgetsManager widgets={widgets} onUpdate={(updated) => setWidgets(updated)} />
                )}
                {effectiveTab === 'system_check' && <SystemCheckView />}
                {effectiveTab === 'backup' && <BackupRestore onRefreshAll={refreshAllData} />}
                {effectiveTab === 'activity' && <ActivityLogView logs={activityLogs} />}
                {effectiveTab === 'settings' && <SettingsView />}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Global Cmd+K Search Modal */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-lg w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-4 shadow-2xl relative">
            <div className="flex items-center gap-3 px-3 py-2 border-b border-[var(--border-soft)] mb-2">
              <Search size={18} className="text-[var(--text-muted)]" />
              <input
                type="text"
                autoFocus
                placeholder="Jump directly to any admin module..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none text-[var(--text)]"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="text-xs font-mono text-[var(--text-muted)] px-1.5 py-0.5 rounded border border-[var(--border)]"
              >
                ESC
              </button>
            </div>

            <div className="space-y-1 max-h-72 overflow-y-auto p-1">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    handleSelectTab(item.id);
                    setSearchModalOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[var(--accent-light)] hover:text-[var(--accent-text)] text-xs font-medium text-[var(--text)] text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">Open tab</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
