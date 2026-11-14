import React from 'react';
import { NotificationItem } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Check, Trash2, MessageSquare, AlertCircle, Info } from 'lucide-react';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onUpdate: (updated: NotificationItem[]) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onUpdate,
}) => {
  const handleMarkAllRead = async () => {
    try {
      const updated = await api.markAllNotificationsRead();
      onUpdate(updated);
      toast.success('Marked all notifications as read.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark notifications read.');
    }
  };

  const handleClearAll = async () => {
    try {
      await api.clearNotifications();
      onUpdate([]);
      toast.success('Notifications cleared.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to clear notifications.');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageSquare size={16} className="text-[var(--accent)]" />;
      case 'system':
        return <Info size={16} className="text-blue-500" />;
      default:
        return <AlertCircle size={16} className="text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Notifications Center
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            System alerts, contact messages, and site updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary text-xs !py-2 !px-3.5 flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>Mark All Read</span>
          </button>
          <button
            onClick={handleClearAll}
            className="btn-secondary text-xs !py-2 !px-3.5 text-rose-600 hover:text-rose-700 flex items-center gap-1.5"
          >
            <Trash2 size={14} />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] divide-y divide-[var(--border-soft)]">
        {notifications.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--text-muted)] font-mono">
            No notifications at this time.
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                !item.read ? 'bg-[var(--accent-light)]/20' : 'hover:bg-[var(--bg-alt)]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-alt)] border border-[var(--border)] flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(item.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-heading font-bold text-sm text-[var(--text)]">{item.title}</h3>
                    {!item.read && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.message}</p>
                </div>
              </div>

              <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                {new Date(item.date).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
