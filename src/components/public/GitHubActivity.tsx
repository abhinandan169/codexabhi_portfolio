import React, { useState, useEffect, useMemo } from 'react';
import { WidgetSettings, SocialLink } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';
import {
  Github,
  GitCommit,
  Star,
  Users,
  FileCode,
  BookOpen,
  ExternalLink,
  Flame,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface GitHubActivityProps {
  widgets: WidgetSettings;
  socialLinks?: SocialLink[];
  profileGithubUsername?: string;
}

interface GitHubUser {
  avatar_url: string;
  name: string;
  login: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  public_gists: number;
  html_url: string;
}

interface GitHubRepo {
  name: string;
  stargazers_count: number;
  fork: boolean;
  language: string | null;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionResponse {
  total: Record<string, number | undefined>;
  contributions: ContributionDay[];
}

// GitHub Official Language Colors
const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  SQL: '#e38c00',
  Shell: '#89e051',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Go: '#00ADD8',
  Rust: '#dea584',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
};

// GitHub Official Contribution Colors
const CONTRIBUTION_COLORS = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
};

// 10-minute cache helper in sessionStorage
const CACHE_TTL_MS = 10 * 60 * 1000;

function getCached<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { timestamp, data } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return data as T;
    }
  } catch {
    // ignore
  }
  return null;
}

function setCached<T>(key: string, data: T): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {
    // ignore
  }
}

export const GitHubActivity: React.FC<GitHubActivityProps> = ({
  widgets,
  socialLinks = [],
  profileGithubUsername,
}) => {
  const { theme } = useTheme();

  // Determine username
  const resolvedUsername = useMemo(() => {
    if (widgets.githubUsername !== undefined) {
      if (widgets.githubUsername.trim()) return widgets.githubUsername.trim();
    }
    if (profileGithubUsername?.trim()) return profileGithubUsername.trim();
    const ghLink = socialLinks.find((s) => s.platform === 'github' && s.enabled)?.url;
    if (ghLink) {
      const match = ghLink.match(/github\.com\/([^/?#]+)/i);
      if (match && match[1]) return match[1];
    }
    if (widgets.githubUsername === undefined && !profileGithubUsername) {
      return 'abhinandan169';
    }
    return '';
  }, [widgets.githubUsername, profileGithubUsername, socialLinks]);

  // States for stats, repos, contributions
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [contributionsData, setContributionsData] = useState<ContributionResponse | null>(null);

  const [loadingUser, setLoadingUser] = useState(true);
  const [errorUser, setErrorUser] = useState<string | null>(null);

  const [loadingRepos, setLoadingRepos] = useState(true);
  const [errorRepos, setErrorRepos] = useState<string | null>(null);

  const [loadingContrib, setLoadingContrib] = useState(true);
  const [errorContrib, setErrorContrib] = useState<string | null>(null);

  const [streakError, setStreakError] = useState(false);

  // Fetch User, Repos, and Contributions
  useEffect(() => {
    if (!resolvedUsername) return;
    let active = true;

    const loadUser = async () => {
      const cachedUser = getCached<GitHubUser>(`gh_user_${resolvedUsername}`);
      if (cachedUser) {
        if (!active) return;
        setUser(cachedUser);
        setLoadingUser(false);
        return;
      }
      setLoadingUser(true);
      setErrorUser(null);
      try {
        const res = await fetch(`https://api.github.com/users/${resolvedUsername}`);
        if (!res.ok) throw new Error(`GitHub user not found (${res.status})`);
        const data = (await res.json()) as GitHubUser;
        if (!active) return;
        setUser(data);
        setCached(`gh_user_${resolvedUsername}`, data);
      } catch (err) {
        if (!active) return;
        setErrorUser(err instanceof Error ? err.message : 'Could not load profile.');
      } finally {
        if (active) setLoadingUser(false);
      }
    };

    const loadRepos = async () => {
      const cachedRepos = getCached<GitHubRepo[]>(`gh_repos_${resolvedUsername}`);
      if (cachedRepos) {
        if (!active) return;
        setRepos(cachedRepos);
        setLoadingRepos(false);
        return;
      }
      setLoadingRepos(true);
      setErrorRepos(null);
      try {
        const res = await fetch(
          `https://api.github.com/users/${resolvedUsername}/repos?per_page=100&sort=updated`
        );
        if (!res.ok) throw new Error(`Could not load repositories (${res.status})`);
        const data = (await res.json()) as GitHubRepo[];
        const list = Array.isArray(data) ? data : [];
        if (!active) return;
        setRepos(list);
        setCached(`gh_repos_${resolvedUsername}`, list);
      } catch (err) {
        if (!active) return;
        setErrorRepos(err instanceof Error ? err.message : 'Could not load repositories.');
      } finally {
        if (active) setLoadingRepos(false);
      }
    };

    const loadContrib = async () => {
      const cachedContrib = getCached<ContributionResponse>(`gh_contrib_${resolvedUsername}`);
      if (cachedContrib) {
        if (!active) return;
        setContributionsData(cachedContrib);
        setLoadingContrib(false);
        return;
      }
      setLoadingContrib(true);
      setErrorContrib(null);
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${resolvedUsername}?y=last`
        );
        if (!res.ok) throw new Error(`Failed to load calendar (${res.status})`);
        const data = (await res.json()) as ContributionResponse;
        if (!active) return;
        setContributionsData(data);
        setCached(`gh_contrib_${resolvedUsername}`, data);
      } catch (err) {
        if (!active) return;
        setErrorContrib(err instanceof Error ? err.message : 'Could not load calendar.');
      } finally {
        if (active) setLoadingContrib(false);
      }
    };

    void Promise.all([loadUser(), loadRepos(), loadContrib()]);
    return () => {
      active = false;
    };
  }, [resolvedUsername]);

  // Calculate total stars
  const totalStars = useMemo(() => {
    return repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  }, [repos]);

  // Calculate languages breakdown
  const languageStats = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalNonFork = 0;

    repos.forEach((r) => {
      if (!r.fork && r.language) {
        counts[r.language] = (counts[r.language] || 0) + 1;
        totalNonFork++;
      }
    });

    if (totalNonFork === 0) return [];

    const sorted = Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalNonFork) * 100),
        color: LANGUAGE_COLORS[name] || 'var(--accent)',
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Normalize percentages to total ~100
    const sumPct = sorted.reduce((s, i) => s + i.percentage, 0);
    if (sumPct > 0 && sorted.length > 0) {
      sorted[0].percentage += 100 - sumPct;
    }

    return sorted;
  }, [repos]);

  // Calendar SVG layout
  const calendarWeeks = useMemo(() => {
    if (!contributionsData?.contributions?.length) return [];
    const days = contributionsData.contributions;
    const weeks: ContributionDay[][] = [];
    let currentWeek: ContributionDay[] = [];

    days.forEach((day) => {
      const d = new Date(day.date + 'T00:00:00');
      const dayOfWeek = d.getDay(); // 0 is Sunday

      // If Sunday and week already has days, push new week
      if (dayOfWeek === 0 && currentWeek.length > 0) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(day);
    });

    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  }, [contributionsData]);

  // Calendar Month Labels
  const monthLabels = useMemo(() => {
    if (!calendarWeeks.length) return [];
    const labels: { text: string; x: number }[] = [];
    let lastMonth = -1;

    calendarWeeks.forEach((week, weekIdx) => {
      const firstDay = week[0];
      if (firstDay) {
        const d = new Date(firstDay.date + 'T00:00:00');
        const month = d.getMonth();
        if (month !== lastMonth && weekIdx < calendarWeeks.length - 2) {
          labels.push({
            text: d.toLocaleString('en-US', { month: 'short' }),
            x: weekIdx * 14 + 32, // 11px cell + 3px gap + left offset
          });
          lastMonth = month;
        }
      }
    });

    return labels;
  }, [calendarWeeks]);

  const totalContributions = useMemo(() => {
    if (!contributionsData?.total) return 0;
    if (typeof contributionsData.total.lastYear === 'number') {
      return contributionsData.total.lastYear;
    }
    const years = Object.keys(contributionsData.total);
    if (years.length > 0) {
      return contributionsData.total[years[years.length - 1]] || 0;
    }
    return contributionsData.contributions.reduce((s, c) => s + c.count, 0);
  }, [contributionsData]);

  // If section is toggled off or no username, hide whole section
  if (widgets.githubEnabled === false || !resolvedUsername) {
    return null;
  }

  const colorPalette = theme.isDark ? CONTRIBUTION_COLORS.dark : CONTRIBUTION_COLORS.light;

  return (
    <section
      id="github-activity"
      data-testid="github-activity-section"
      className="section-y bg-[var(--bg-alt)] border-y border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">GitHub</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              Consistency, in <span className="text-[var(--accent)]">green &amp; red.</span>
            </AnimatedSectionTitle>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2">
              A live snapshot of my open-source activity, contributions, and streaks.
            </p>
          </div>

          <a
            href={`https://github.com/${resolvedUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--text)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all bg-white dark:bg-[#141416] shrink-0"
          >
            <Github size={14} className="text-[var(--accent)]" />
            <span>@{resolvedUsername} on GitHub</span>
            <ExternalLink size={13} />
          </a>
        </div>

        {/* 3-Column Grid on lg, 1-Column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-12">
          {/* a) Stats card (lg:col-span-2) */}
          {(widgets.showStats ?? true) && (
            <div
              data-testid="github-stats-card"
              className="card-soft glow-card p-6 sm:p-7 bg-white dark:bg-[#141416] border border-[var(--border)] lg:col-span-2 flex flex-col justify-between"
            >
              {loadingUser || loadingRepos ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
                  <span>Loading GitHub stats...</span>
                </div>
              ) : errorUser ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-rose-500">
                  <AlertCircle size={18} />
                  <span>Could not load data for @{resolvedUsername}.</span>
                </div>
              ) : user ? (
                <>
                  {/* Top user lockup */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
                    <div className="flex items-center gap-4">
                      <img
                        src={user.avatar_url}
                        alt={user.name || user.login}
                        className="w-14 h-14 rounded-full object-cover border-2 border-[var(--accent)] shrink-0 shadow-sm"
                        loading="lazy"
                      />
                      <div>
                        <h3 className="font-heading font-bold text-lg text-[var(--text)] leading-snug">
                          {user.name || user.login}
                        </h3>
                        <a
                          href={user.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                        >
                          @{user.login}
                        </a>
                        {user.bio && (
                          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1 max-w-lg leading-relaxed">
                            {user.bio}
                          </p>
                        )}
                      </div>
                    </div>

                    <a
                      href={user.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--text)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors self-start shrink-0"
                    >
                      <Github size={13} />
                      <span>View Profile</span>
                    </a>
                  </div>

                  {/* 5 small tiles */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6">
                    <div className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-center flex flex-col items-center justify-center">
                      <BookOpen size={15} className="text-[var(--accent)] mb-1" />
                      <span className="font-mono font-extrabold text-base text-[var(--text)]">
                        {user.public_repos}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                        Public Repos
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-center flex flex-col items-center justify-center">
                      <Star size={15} className="text-amber-500 mb-1" />
                      <span className="font-mono font-extrabold text-base text-[var(--text)]">
                        {totalStars}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                        Total Stars
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-center flex flex-col items-center justify-center">
                      <Users size={15} className="text-[var(--accent)] mb-1" />
                      <span className="font-mono font-extrabold text-base text-[var(--text)]">
                        {user.followers}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                        Followers
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-center flex flex-col items-center justify-center">
                      <Users size={15} className="text-[var(--text-secondary)] mb-1" />
                      <span className="font-mono font-extrabold text-base text-[var(--text)]">
                        {user.following}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                        Following
                      </span>
                    </div>

                    <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] text-center flex flex-col items-center justify-center">
                      <FileCode size={15} className="text-[var(--accent)] mb-1" />
                      <span className="font-mono font-extrabold text-base text-[var(--text)]">
                        {user.public_gists}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                        Public Gists
                      </span>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* b) Streak card (1 column) */}
          {(widgets.showStreak ?? true) && (
            <div
              data-testid="github-streak-card"
              className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Flame size={17} className="text-[var(--accent)]" />
                  <h3 className="font-heading font-bold text-sm text-[var(--text)]">
                    Contribution Streak
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Live Stats
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center overflow-hidden min-h-[160px]">
                {streakError ? (
                  <div className="text-center p-4 text-xs text-[var(--text-secondary)]">
                    <p className="font-mono mb-1 text-[var(--text)]">Streak stats unavailable.</p>
                    <p className="text-[11px] text-[var(--text-muted)]">Visit GitHub to view streaks.</p>
                  </div>
                ) : (
                  <img
                    src={`https://streak-stats.demolab.com?user=${resolvedUsername}&theme=default&hide_border=true&ring=E53935&fire=E53935&currStreakLabel=E53935`}
                    alt={`${resolvedUsername}'s GitHub streak`}
                    className="w-full h-auto object-contain dark:brightness-95 transition-opacity duration-300"
                    loading="lazy"
                    onError={() => setStreakError(true)}
                  />
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border-soft)] text-center">
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Calculated from daily commits & PRs
                </span>
              </div>
            </div>
          )}

          {/* c) Contribution Calendar (lg:col-span-3) */}
          {(widgets.showCalendar ?? true) && (
            <div
              data-testid="github-calendar-card"
              className="card-soft glow-card p-6 bg-white dark:bg-[#141416] border border-[var(--border)] lg:col-span-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <GitCommit size={18} className="text-[var(--accent)]" />
                  <h3 className="font-heading font-bold text-base text-[var(--text)]">
                    Contribution Calendar
                  </h3>
                </div>

                <div className="text-xs font-mono">
                  <span className="font-bold text-[var(--text)] text-sm">{totalContributions}</span>{' '}
                  <span className="text-[var(--text-secondary)]">contributions in the last year</span>
                </div>
              </div>

              {loadingContrib ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
                  <span>Loading contribution calendar...</span>
                </div>
              ) : errorContrib ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-rose-500">
                  <AlertCircle size={18} />
                  <span>Could not load calendar for @{resolvedUsername}.</span>
                </div>
              ) : calendarWeeks.length > 0 ? (
                <div className="overflow-x-auto pb-3 -mx-2 px-2 scrollbar-thin">
                  <div className="min-w-[720px]">
                    <svg
                      width={calendarWeeks.length * 14 + 36}
                      height={125}
                      className="font-mono text-[10px] text-[var(--text-muted)] select-none"
                    >
                      {/* Month Labels */}
                      {monthLabels.map((lbl, idx) => (
                        <text
                          key={idx}
                          x={lbl.x}
                          y={10}
                          fill="currentColor"
                          className="text-[10px] fill-[var(--text-muted)]"
                        >
                          {lbl.text}
                        </text>
                      ))}

                      {/* Day Labels: Mon, Wed, Fri */}
                      <text x={4} y={38} fill="currentColor" className="text-[9px] fill-[var(--text-muted)]">
                        Mon
                      </text>
                      <text x={4} y={66} fill="currentColor" className="text-[9px] fill-[var(--text-muted)]">
                        Wed
                      </text>
                      <text x={4} y={94} fill="currentColor" className="text-[9px] fill-[var(--text-muted)]">
                        Fri
                      </text>

                      {/* Contribution Grid */}
                      <g transform="translate(32, 20)">
                        {calendarWeeks.map((week, wIdx) => (
                          <g key={wIdx} transform={`translate(${wIdx * 14}, 0)`}>
                            {week.map((day) => {
                              const d = new Date(day.date + 'T00:00:00');
                              const row = d.getDay(); // 0..6
                              const fill = colorPalette[day.level] || colorPalette[0];

                              return (
                                <rect
                                  key={day.date}
                                  x={0}
                                  y={row * 14}
                                  width={11}
                                  height={11}
                                  rx={2}
                                  fill={fill}
                                  className="transition-transform hover:scale-125 cursor-pointer origin-center"
                                >
                                  <title>
                                    {day.count} {day.count === 1 ? 'contribution' : 'contributions'} on{' '}
                                    {day.date}
                                  </title>
                                </rect>
                              );
                            })}
                          </g>
                        ))}
                      </g>
                    </svg>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-[var(--text-muted)] font-mono">
                  No contribution data recorded yet.
                </div>
              )}

              {/* Legend row */}
              <div className="flex items-center justify-end gap-2 pt-3 text-xs font-mono text-[var(--text-secondary)]">
                <span>Less</span>
                <div className="flex items-center gap-1">
                  {colorPalette.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span>More</span>
              </div>
            </div>
          )}

          {/* d) Most Used Languages (lg:col-span-3) */}
          {(widgets.showLanguages ?? true) && (
            <div
              data-testid="github-languages-card"
              className="card-soft glow-card p-6 bg-white dark:bg-[#141416] border border-[var(--border)] lg:col-span-3"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Github size={17} className="text-[var(--accent)]" />
                  <h3 className="font-heading font-bold text-base text-[var(--text)]">
                    Most Used Languages
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Across public repositories
                </span>
              </div>

              {loadingRepos ? (
                <div className="py-6 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Loader2 className="animate-spin text-[var(--accent)]" size={16} />
                  <span>Loading language breakdown...</span>
                </div>
              ) : errorRepos ? (
                <div className="py-4 text-xs text-rose-500">Could not calculate languages.</div>
              ) : languageStats.length > 0 ? (
                <>
                  {/* Multi-colored progress bar */}
                  <div className="w-full h-3 rounded-full overflow-hidden flex mb-5 bg-[var(--bg-alt)] border border-[var(--border)]">
                    {languageStats.map((lang) => (
                      <div
                        key={lang.name}
                        style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                        title={`${lang.name}: ${lang.percentage}%`}
                        className="h-full transition-all duration-500"
                      />
                    ))}
                  </div>

                  {/* Legend Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    {languageStats.map((lang) => (
                      <div
                        key={lang.name}
                        className="flex items-center gap-2 p-2 rounded-lg bg-[var(--bg-alt)] border border-[var(--border)]"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: lang.color }}
                        />
                        <span className="font-semibold text-[var(--text)] truncate">{lang.name}</span>
                        <span className="text-[var(--text-muted)] ml-auto">{lang.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-4 text-xs font-mono text-[var(--text-muted)]">
                  No public repository languages detected.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer line */}
        <div className="text-center mt-10">
          <p className="text-xs font-mono text-[var(--text-muted)]">
            Powered by public GitHub API · updates automatically
          </p>
        </div>
      </div>
    </section>
  );
};
