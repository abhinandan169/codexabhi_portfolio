import React from 'react';
import {
  Users,
  Eye,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  Plus,
  Palette,
  Download,
  CheckCircle,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AnalyticsData, Message, ActivityLogItem } from '../../../types';

interface DashboardOverviewProps {
  analytics: AnalyticsData;
  messages: Message[];
  activityLogs: ActivityLogItem[];
  setActiveTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  analytics,
  messages,
  activityLogs,
  setActiveTab,
}) => {
  const unreadMessagesCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Site stats, new messages, and recent updates.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('projects')}
            data-testid="quick-add-project"
            className="btn-primary text-xs !py-2 !px-3.5 flex items-center gap-1.5"
          >
            <Plus size={15} />
            <span>New Project</span>
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            data-testid="quick-customize-theme"
            className="btn-secondary text-xs !py-2 !px-3.5 flex items-center gap-1.5"
          >
            <Palette size={15} />
            <span>Appearance</span>
          </button>
          <button
            onClick={() => setActiveTab('backup')}
            data-testid="quick-export-backup"
            className="btn-secondary text-xs !py-2 !px-3.5 flex items-center gap-1.5"
          >
            <Download size={15} />
            <span>Backup</span>
          </button>
        </div>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-0">
        <div className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Total Page Views
            </span>
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center">
              <Eye size={16} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-[var(--text)]">
              {analytics.totalViews.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={12} />
              <span>+18.4%</span>
            </span>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] mt-1 block">Since last 30 days</span>
        </div>

        <div className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Unique Visitors
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-[var(--text)]">
              {analytics.uniqueVisitors.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={12} />
              <span>+12.1%</span>
            </span>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] mt-1 block">Global developer audience</span>
        </div>

        <div className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Inbound Messages
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MessageSquare size={16} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-[var(--text)]">
              {messages.length}
            </span>
            {unreadMessagesCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-[var(--accent)] text-white">
                {unreadMessagesCount} unread
              </span>
            ) : (
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                All caught up
              </span>
            )}
          </div>
          <span className="text-[11px] text-[var(--text-muted)] mt-1 block">Stored in local CMS database</span>
        </div>

        <div className="card-soft glow-card p-5 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Resume Downloads
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Download size={16} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-[var(--text)]">
              {analytics.resumeDownloads}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={12} />
              <span>+24%</span>
            </span>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] mt-1 block">Recruiter engagement</span>
        </div>
      </div>

      {/* Traffic Chart */}
      <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)]">
              Weekly Traffic & Visitor Rhythm
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">Daily views vs unique visitor trajectory</p>
          </div>
          <button
            onClick={() => setActiveTab('analytics')}
            className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
          >
            <span>Full Analytics Report</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.viewsByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                name="Total Views"
                stroke="var(--accent)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#viewsGradient)"
              />
              <Area
                type="monotone"
                dataKey="visitors"
                name="Unique Visitors"
                stroke="#2563EB"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#visitorsGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Split Grid: Recent Inbound Messages & Recent CMS Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Inbound Messages */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Recent Inbound Inquiries
            </h3>
            <button
              onClick={() => setActiveTab('messages')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View Inbox ({messages.length})
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No messages received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {messages.slice(0, 3).map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => setActiveTab('messages')}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] hover:border-[var(--accent)] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-[var(--text)] truncate">
                      {msg.name}
                    </span>
                    {!msg.read && (
                      <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-[var(--accent)] truncate mb-1">
                    {msg.subject || 'Direct inquiry'}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Log */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Live Activity Stream
            </h3>
            <button
              onClick={() => setActiveTab('activity')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View All Logs
            </button>
          </div>

          <div className="space-y-3.5">
            {activityLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="flex items-start gap-3 text-xs">
                <div className="w-7 h-7 rounded-lg bg-[var(--bg-alt)] border border-[var(--border)] flex items-center justify-center shrink-0 mt-0.5 text-[var(--accent)]">
                  <CheckCircle size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[var(--text)]">{log.action} · {log.entity}</span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[var(--text-secondary)] truncate mt-0.5">{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
