import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import { toast } from 'sonner';
import { ShieldCheck, AlertCircle, Loader2, Mail, Lock } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [currentEmail, setCurrentEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      if (!isSupabaseConfigured) return;
      const { data } = await supabase.auth.getUser();
      if (data.user?.email) {
        setCurrentEmail(data.user.email);
        setNewEmail(data.user.email);
      }
    };
    void loadUser();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword && newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    const emailChanged = newEmail.trim() && newEmail.trim() !== currentEmail;
    if (!emailChanged && !newPassword) {
      toast.info('No credential changes entered.');
      return;
    }

    setSaving(true);
    try {
      await api.updateAdminCredentials({
        email: emailChanged ? newEmail.trim() : undefined,
        password: newPassword || undefined,
      });
      if (emailChanged) {
        toast.success('Email confirmation sent to your updated address.');
      } else {
        toast.success('Admin password updated!');
      }
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update credentials.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="pb-6 border-b border-[var(--border)]">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
          Admin Account &amp; Security Settings
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Manage your Supabase administrator login email and password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="card-soft p-6 sm:p-8 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Update Supabase Auth Account</h3>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                  Admin Login Email
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="input-x pl-10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    New Password (Optional)
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="password"
                      placeholder="Min 6 characters..."
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input-x pl-10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="password"
                      placeholder="Re-type new password..."
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="input-x pl-10 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-soft)] flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{saving ? 'Updating...' : 'Update Credentials'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-3">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
              <ShieldCheck size={18} />
              <span>Supabase Auth Active</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Authentication and session tokens are verified directly by Supabase Auth. Only signed-in users can write database rows or upload to storage.
            </p>
            <div className="pt-3 border-t border-[var(--border-soft)] text-[11px] font-mono text-[var(--text-muted)] space-y-1">
              <div className="truncate">Signed in: {currentEmail || 'Not loaded'}</div>
              <div>Provider: Email &amp; Password</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
