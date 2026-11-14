import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { AnalyticsData } from '../../../types';

interface AnalyticsViewProps {
  analytics: AnalyticsData;
}

const PIE_COLORS = ['#E53935', '#2563EB', '#10B981', '#F59E0B'];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ analytics }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
          Traffic Analytics & Insights
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Detailed metrics across portfolio visits, reader devices, browser distributions, and referrer origins.
        </p>
      </div>

      {/* Main Views & Visitors Trajectory */}
      <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)]">Daily Traffic Trends</h3>
            <p className="text-xs text-[var(--text-secondary)]">Past 7 days volume comparison</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />
              <span>Page Views</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              <span>Unique Visitors</span>
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.viewsByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="aViewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="aVisitorsGrad" x1="0" y1="0" x2="0" y2="1">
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
                }}
              />
              <Area type="monotone" dataKey="views" name="Page Views" stroke="var(--accent)" strokeWidth={2.5} fill="url(#aViewsGrad)" />
              <Area type="monotone" dataKey="visitors" name="Unique Visitors" stroke="#2563EB" strokeWidth={2} fill="url(#aVisitorsGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-Column Grid: Device Split & Browser Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Device Breakdown */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <h3 className="font-heading font-bold text-base text-[var(--text)] mb-1">
            Device Distribution
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mb-4">Desktop vs Mobile proportion</p>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.devices}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {analytics.devices.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  formatter={(value) => <span className="text-xs text-[var(--text)]">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Browser Breakdown */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
          <h3 className="font-heading font-bold text-base text-[var(--text)] mb-1">
            Top User Browsers
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mb-4">Visitor browser breakdown</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.browsers} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name="Share %" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Traffic Sources Table */}
      <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)]">
        <h3 className="font-heading font-bold text-base text-[var(--text)] mb-4">
          Inbound Traffic Sources & Referrals
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Referral Source</th>
                <th className="py-3 px-4 font-semibold">Total Visits</th>
                <th className="py-3 px-4 font-semibold">Audience Share</th>
                <th className="py-3 px-4 font-semibold">Bar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {analytics.trafficSources.map((item, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-alt)] transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-[var(--text)]">{item.source}</td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                    {item.visits.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[var(--accent)]">
                    {item.percentage}%
                  </td>
                  <td className="py-3.5 px-4 w-44">
                    <div className="w-full h-2 bg-[#F3F4F6] dark:bg-[#26262A] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
