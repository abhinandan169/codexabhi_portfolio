import React, { useState } from 'react';
import { Message } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Star, Mail, Trash2, MailOpen, Reply, X, Search } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface MessagesManagerProps {
  messages: Message[];
  onUpdate: (updated: Message[]) => void;
}

export const MessagesManager: React.FC<MessagesManagerProps> = ({ messages, onUpdate }) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filteredMessages = messages.filter((m) => {
    if (filter === 'unread' && m.read) return false;
    if (filter === 'starred' && !m.starred) return false;
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      m.name.toLowerCase().includes(term) ||
      m.email.toLowerCase().includes(term) ||
      m.subject.toLowerCase().includes(term) ||
      m.message.toLowerCase().includes(term)
    );
  });

  const handleToggleStar = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const target = messages.find((m) => m.id === id);
    if (!target) return;
    try {
      const updated = await api.updateMessageStatus(id, { starred: !target.starred });
      onUpdate(updated);
      if (selectedMessage?.id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, starred: !target.starred } : null));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update star status.');
    }
  };

  const handleToggleRead = async (e: React.MouseEvent, id: string, currentRead: boolean) => {
    e.stopPropagation();
    try {
      const updated = await api.updateMessageStatus(id, { read: !currentRead });
      onUpdate(updated);
      if (selectedMessage?.id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, read: !currentRead } : null));
      }
      toast.success(currentRead ? 'Marked as unread' : 'Marked as read');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update read status.');
    }
  };

  const handleOpenDetail = async (m: Message) => {
    setSelectedMessage({ ...m, read: true });
    if (!m.read) {
      try {
        const updated = await api.updateMessageStatus(m.id, { read: true });
        onUpdate(updated);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to mark message read.');
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = await api.deleteMessage(deleteTargetId);
      onUpdate(updated);
      if (selectedMessage?.id === deleteTargetId) {
        setSelectedMessage(null);
      }
      setDeleteTargetId(null);
      toast.success('Message deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete message.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Inbound Communications Inbox
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Review inquiries submitted through your portfolio contact form.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#141416] rounded-full border border-[var(--border)] shadow-sm">
          {(['all', 'unread', 'starred'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all capitalize ${
                filter === tab
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="card-soft bg-white dark:bg-[#141416] border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search by sender, email, or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-x pl-9 py-2 text-xs"
            />
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {filteredMessages.length} conversations
          </span>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--text-muted)] font-mono">
            No messages found in this view.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => handleOpenDetail(msg)}
                className={`p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[var(--bg-alt)] transition-colors ${
                  !msg.read ? 'bg-[var(--accent-light)]/20 font-semibold' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    onClick={(e) => handleToggleStar(e, msg.id)}
                    className="text-[var(--text-muted)] hover:text-amber-500"
                  >
                    <Star
                      size={17}
                      className={msg.starred ? 'text-amber-500 fill-amber-500' : ''}
                    />
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-heading font-bold text-sm text-[var(--text)] truncate">
                        {msg.name}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)] truncate">
                        &lt;{msg.email}&gt;
                      </span>
                      {!msg.read && (
                        <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate">
                      <strong className="text-[var(--text)]">{msg.subject}: </strong>
                      {msg.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
                    {new Date(msg.date).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <button
                    onClick={(e) => handleToggleRead(e, msg.id, msg.read)}
                    title={msg.read ? 'Mark as unread' : 'Mark as read'}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {msg.read ? <MailOpen size={16} /> : <Mail size={16} className="text-[var(--accent)]" />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTargetId(msg.id);
                    }}
                    title="Delete message"
                    className="p-1.5 text-[var(--text-muted)] hover:text-rose-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message Reader Drawer / Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-xl w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setSelectedMessage(null)}
              className="absolute top-4 right-4 p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={18} />
            </button>

            <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--border-soft)]">
              <div>
                <h3 className="font-heading font-bold text-xl text-[var(--text)]">
                  {selectedMessage.subject || 'Inbound Inquiry'}
                </h3>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                  Received {new Date(selectedMessage.date).toLocaleString()}
                </p>
              </div>
              <button
                onClick={(e) => handleToggleStar(e, selectedMessage.id)}
                className="p-2"
              >
                <Star
                  size={20}
                  className={selectedMessage.starred ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}
                />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--border-soft)] mb-6">
              <div className="text-xs font-semibold text-[var(--text)]">{selectedMessage.name}</div>
              <div className="text-xs font-mono text-[var(--accent)]">{selectedMessage.email}</div>
            </div>

            <div className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-wrap mb-8">
              {selectedMessage.message}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-soft)]">
              <button
                onClick={() => setDeleteTargetId(selectedMessage.id)}
                className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
              >
                <Trash2 size={14} />
                <span>Delete Message</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="btn-secondary text-xs !py-2 !px-4"
                >
                  Close
                </button>
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(
                    selectedMessage.subject
                  )}`}
                  className="btn-primary text-xs !py-2 !px-4 flex items-center gap-1.5"
                >
                  <Reply size={15} />
                  <span>Reply via Email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Message"
        message="Are you sure you want to permanently delete this message?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
