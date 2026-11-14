import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  Code2,
  Loader2,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { toast } from 'sonner';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '';
  const safeRedirect =
    rawRedirect.startsWith('/admin') && !rawRedirect.startsWith('/admin/login')
      ? rawRedirect
      : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSentMsg, setResetSentMsg] = useState('');

  // Enforce noindex, nofollow on /admin/login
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

  // Redirect if already authenticated with Supabase
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      if (!isSupabaseConfigured) {
        if (mounted) setCheckingSession(false);
        return;
      }
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted && data.session) {
          navigate(safeRedirect, { replace: true });
          return;
        }
      } catch {
        // stay on login page
      } finally {
        if (mounted) setCheckingSession(false);
      }
    };
    void check();
    return () => {
      mounted = false;
    };
  }, [navigate, safeRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      const msg = 'Backend not connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      if (res.success) {
        toast.success('Signed in to Admin Panel.');
        navigate(safeRedirect, { replace: true });
      } else {
        const msg = res.error || 'Invalid email or password.';
        setErrorMsg(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetSentMsg('');
    if (!resetEmail.trim()) return;

    setSendingReset(true);
    try {
      const res = await api.requestPasswordReset(resetEmail);
      if (res.success) {
        setResetSentMsg('Password reset link sent! Check your email inbox.');
        toast.success('Reset email sent!');
      } else {
        toast.error(res.error || 'Failed to send reset link.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send reset link.');
    } finally {
      setSendingReset(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[var(--bg-alt)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-alt)] flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-200">
      {/* Red Banner if Supabase is not configured */}
      {!isSupabaseConfigured && (
        <div
          data-testid="backend-not-connected-banner"
          className="w-full max-w-md mb-5 p-3.5 rounded-xl bg-rose-600 text-white flex items-start gap-2.5 text-xs shadow-md"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Backend not connected. Add your Supabase keys.</strong>
            <span className="opacity-90">
              Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables, then restart.
            </span>
          </div>
        </div>
      )}

      {/* Back to Site link */}
      <div className="w-full max-w-md mb-6 flex justify-between items-center">
        <Link
          to="/"
          data-testid="login-back-to-site"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Portfolio</span>
        </Link>

        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Protected CMS Access
        </span>
      </div>

      <div className="w-full max-w-md">
        {/* Header Lockup */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center mx-auto shadow-md mb-4">
            <Code2 size={28} className="stroke-[2.2]" style={{ color: 'var(--accent-fg, #FFFFFF)' }} />
          </div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Admin Panel
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1.5">
            Sign in with your Supabase administrator account
          </p>
        </div>

        {/* Card Form */}
        <div className="card-soft p-6 sm:p-8 bg-white dark:bg-[#141416] border border-[var(--border)] shadow-xl relative">
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-widest text-[var(--text-muted)] font-semibold mb-2">
                Admin Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  data-testid="login-input-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourdomain.com"
                  className="input-x pl-11 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[var(--text-muted)] font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSentMsg('');
                    setForgotModalOpen(true);
                  }}
                  data-testid="login-forgot-password-link"
                  className="text-xs text-[var(--accent-text)] hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  data-testid="login-input-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-x pl-11 pr-11 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !isSupabaseConfigured}
              data-testid="login-submit-btn"
              className="w-full btn-primary !py-3 text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-soft)] text-center text-xs text-[var(--text-muted)]">
            <span>Authenticated via Supabase Auth &amp; Row Level Security</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-sm w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={18} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] text-[var(--accent-text)] flex items-center justify-center mb-3">
              <KeyRound size={20} />
            </div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-1">Reset Password</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
              Enter your admin email address to receive a password reset link from Supabase Auth.
            </p>

            {resetSentMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-700 dark:text-emerald-300">
                {resetSentMsg}
              </div>
            )}

            <form onSubmit={handleSendReset} className="space-y-4">
              <input
                type="email"
                required
                placeholder="admin@yourdomain.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="input-x text-sm"
              />
              <button
                type="submit"
                disabled={sendingReset || !isSupabaseConfigured}
                className="w-full btn-primary text-xs !py-2.5 flex items-center justify-center gap-2"
              >
                {sendingReset ? <Loader2 size={14} className="animate-spin" /> : null}
                <span>{sendingReset ? 'Sending...' : 'Send Reset Email'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
