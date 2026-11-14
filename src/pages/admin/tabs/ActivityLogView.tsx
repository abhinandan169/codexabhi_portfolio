import React, { useState } from 'react';
import { ActivityLogItem } from '../../../types';
import { Search } from 'lucide-react';

interface ActivityLogViewProps {
  logs: ActivityLogItem[];
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="pb-6 border-b border-[var(--border)]">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
          System Activity & Audit Log
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Historical record of all modifications, updates, logins, and settings changes.
        </p>
      </div>

      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search activity records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-x pl-9 py-2 text-xs"
            />
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {filteredLogs.length} events logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Module</th>
                <th className="py-3 px-4 font-semibold">Description Details</th>
                <th className="py-3 px-4 font-semibold text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[var(--bg-alt)] transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-[var(--accent)]">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--bg-alt)] border border-[var(--border)] font-semibold text-[var(--text)]">
                      {log.entity}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--text)] font-medium max-w-md truncate">
                    {log.details}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-muted)] text-right whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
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
