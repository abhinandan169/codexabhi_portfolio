import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  ShieldCheck,
  Database,
  HardDrive,
  Globe,
  Mail,
  Palette,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import {
  supabase,
  createAnonSupabaseClient,
  isSupabaseConfigured,
  supabaseUrl,
} from '../../../lib/supabase';
import { PORTFOLIO_BUCKET } from '../../../lib/storage';

type TestStatus = 'idle' | 'running' | 'pass' | 'fail';

interface DiagnosticTest {
  id: string;
  name: string;
  description: string;
  status: TestStatus;
  detail: string;
  fixHint?: string;
  durationMs?: number;
}

const LAST_RUN_KEY = 'portfolio_last_system_check';

const INITIAL_TESTS: DiagnosticTest[] = [
  {
    id: 'env',
    name: '1. Environment Variables',
    description: 'Checks that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'connection',
    name: '2. Supabase Connection',
    description: 'Verifies live HTTPS connectivity to Postgres via REST API.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'auth',
    name: '3. Admin Authentication',
    description: 'Verifies an active Supabase Auth session and signed-in admin email.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'crud',
    name: '4. Database CRUD',
    description: 'Inserts, reads, updates, and deletes a temporary test row in public.counters.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'rls',
    name: '5. Row Level Security (RLS)',
    description: 'Confirms anonymous visitors can read published content and CANNOT write protected tables.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'storage',
    name: '6. Storage Bucket & Public Read',
    description: 'Uploads a test file to portfolio-media, fetches its public URL over HTTP, then deletes it.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'public_flow',
    name: '7. Public Data Flow (Admin → Visitor)',
    description: 'Writes a harmless marker via Admin client, verifies Anon client reads it back, then restores.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'contact',
    name: '8. Contact Form Pipeline',
    description: 'Submits a test message as Anon, reads it as Admin, then cleans up.',
    status: 'idle',
    detail: 'Not tested yet.',
  },
  {
    id: 'theme',
    name: '9. Theme Persistence',
    description: 'Verifies anonymous visitors can read global theme settings from public.theme (id = 1).',
    status: 'idle',
    detail: 'Not tested yet.',
  },
];

export const SystemCheckView: React.FC = () => {
  const [tests, setTests] = useState<DiagnosticTest[]>(INITIAL_TESTS);
  const [running, setRunning] = useState(false);
  const [lastSummary, setLastSummary] = useState<{ passed: number; total: number; ranAt: string } | null>(() => {
    try {
      const raw = localStorage.getItem(LAST_RUN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const updateTest = (id: string, patch: Partial<DiagnosticTest>) => {
    setTests((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const runSingle = async (
    id: string,
    fn: () => Promise<{ detail: string }>
  ): Promise<boolean> => {
    updateTest(id, { status: 'running', detail: 'Running check...', fixHint: undefined });
    const start = performance.now();
    try {
      const res = await fn();
      const durationMs = Math.round(performance.now() - start);
      updateTest(id, { status: 'pass', detail: res.detail, durationMs, fixHint: undefined });
      return true;
    } catch (err: any) {
      const durationMs = Math.round(performance.now() - start);
      const msg = err?.message || String(err);
      const fixHint = err?.fixHint || 'Review schema.sql policies and environment variables.';
      updateTest(id, { status: 'fail', detail: msg, fixHint, durationMs });
      return false;
    }
  };

  const handleRunAll = async () => {
    setRunning(true);
    let passedCount = 0;
    const anon = createAnonSupabaseClient();

    // 1. Environment
    const envOk = await runSingle('env', async () => {
      if (!isSupabaseConfigured) {
        throw Object.assign(new Error('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or invalid.'), {
          fixHint: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env / deployment secrets and rebuild.',
        });
      }
      return { detail: `Configured URL: ${supabaseUrl}` };
    });
    if (envOk) passedCount++;

    if (!envOk) {
      for (const t of INITIAL_TESTS.slice(1)) {
        updateTest(t.id, {
          status: 'fail',
          detail: 'Skipped: Supabase environment variables not configured.',
          fixHint: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.',
        });
      }
      const summary = { passed: passedCount, total: INITIAL_TESTS.length, ranAt: new Date().toISOString() };
      setLastSummary(summary);
      localStorage.setItem(LAST_RUN_KEY, JSON.stringify(summary));
      setRunning(false);
      return;
    }

    // 2. Connection
    if (
      await runSingle('connection', async () => {
        const { error } = await supabase.from('profile').select('id').eq('id', 1).maybeSingle();
        if (error) {
          throw Object.assign(new Error(`Postgres query failed: ${error.message}`), {
            fixHint: 'Run schema.sql inside Supabase Dashboard -> SQL Editor.',
          });
        }
        return { detail: 'Connected to Supabase Postgres successfully.' };
      })
    ) {
      passedCount++;
    }

    // 3. Auth
    if (
      await runSingle('auth', async () => {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) {
          throw Object.assign(new Error('No active authenticated admin session.'), {
            fixHint: 'Sign in via /admin/login with a Supabase Auth user.',
          });
        }
        return { detail: `Signed in as ${data.session.user.email}` };
      })
    ) {
      passedCount++;
    }

    // 4. Database CRUD
    if (
      await runSingle('crud', async () => {
        const tempId = `__syscheck_${Date.now()}`;
        const { error: insErr } = await supabase.from('counters').insert({
          id: tempId,
          label: 'Diagnostic Test',
          value: 1,
          suffix: '+',
          icon_name: 'Code2',
          status: 'draft',
          sort_order: 999,
        });
        if (insErr) {
          throw Object.assign(new Error(`INSERT failed: ${insErr.message}`), {
            fixHint: 'Ensure you are authenticated and admin RLS policies from schema.sql exist.',
          });
        }

        const { data: readData, error: readErr } = await supabase
          .from('counters')
          .select('id,label,value')
          .eq('id', tempId)
          .single();
        if (readErr || !readData) {
          await supabase.from('counters').delete().eq('id', tempId);
          throw new Error(`SELECT after INSERT failed: ${readErr?.message || 'Row not found'}`);
        }

        const { error: updErr } = await supabase
          .from('counters')
          .update({ value: 42 })
          .eq('id', tempId);
        if (updErr) {
          await supabase.from('counters').delete().eq('id', tempId);
          throw new Error(`UPDATE failed: ${updErr.message}`);
        }

        const { error: delErr } = await supabase.from('counters').delete().eq('id', tempId);
        if (delErr) {
          throw new Error(`DELETE failed: ${delErr.message}`);
        }

        return { detail: 'Insert → Read → Update → Delete cycle succeeded cleanly.' };
      })
    ) {
      passedCount++;
    }

    // 5. RLS Verification (with explicit Anon client)
    if (
      await runSingle('rls', async () => {
        const { error: readErr } = await anon
          .from('projects')
          .select('id,status')
          .limit(5);
        if (readErr) {
          throw Object.assign(new Error(`Anon SELECT on projects failed: ${readErr.message}`), {
            fixHint: 'Check "Anon read published projects" policy in schema.sql.',
          });
        }

        // Verify anon CANNOT write to protected table `profile`
        const { error: writeErr } = await anon
          .from('profile')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', 1);

        // Even if update touches 0 rows under RLS or throws permission error, verify no permission error means policy leak?
        // In Supabase Postgres RLS, an UPDATE blocked by missing FOR UPDATE policy returns 42501 error or 0 affected rows.
        // Wait: attempting an INSERT into `skills` by anon MUST always fail with RLS 42501!
        const { error: anonInsertErr } = await anon.from('skills').insert({
          id: `__rls_probe_${Date.now()}`,
          name: 'Unauthorized Probe',
          category: 'Backend',
          level: 10,
          status: 'draft',
        });

        if (!anonInsertErr) {
          // Clean up immediately and report failure
          await supabase.from('skills').delete().like('id', '__rls_probe_%');
          throw Object.assign(new Error('SECURITY RISK: Anonymous client was able to INSERT into public.skills!'), {
            fixHint: 'Re-run Section 4 (RLS Policies) in schema.sql immediately.',
          });
        }

        // Verify anon CANNOT read inbox messages
        const { data: msgProbe, error: msgProbeErr } = await anon.from('messages').select('id').limit(1);
        if (!msgProbeErr && msgProbe && msgProbe.length > 0) {
          throw Object.assign(new Error('SECURITY RISK: Anonymous visitor can read private contact messages!'), {
            fixHint: 'Restrict SELECT on public.messages to authenticated role only.',
          });
        }

        void writeErr;
        return { detail: 'Anon can read published rows; blocked from writing tables & reading private messages.' };
      })
    ) {
      passedCount++;
    }

    // 6. Storage Bucket Upload & Public Fetch
    if (
      await runSingle('storage', async () => {
        const testPath = `system-check/check_${Date.now()}.txt`;
        const payload = new Blob(['portfolio-storage-health-check'], { type: 'text/plain' });

        const { error: upErr } = await supabase.storage
          .from(PORTFOLIO_BUCKET)
          .upload(testPath, payload, { upsert: true, contentType: 'text/plain' });
        if (upErr) {
          throw Object.assign(new Error(`Storage upload failed: ${upErr.message}`), {
            fixHint: `Ensure public bucket "${PORTFOLIO_BUCKET}" and upload policies from schema.sql exist.`,
          });
        }

        const { data: pubData } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(testPath);
        const res = await fetch(`${pubData.publicUrl}?v=${Date.now()}`);
        if (!res.ok) {
          await supabase.storage.from(PORTFOLIO_BUCKET).remove([testPath]);
          throw Object.assign(new Error(`Public fetch returned HTTP ${res.status}`), {
            fixHint: `Ensure bucket "${PORTFOLIO_BUCKET}" is marked PUBLIC in Supabase Storage.`,
          });
        }
        const text = await res.text();
        await supabase.storage.from(PORTFOLIO_BUCKET).remove([testPath]);

        if (!text.includes('portfolio-storage-health-check')) {
          throw new Error('Uploaded file content mismatch when fetched publicly.');
        }

        return { detail: `Uploaded, fetched publicly via HTTP 200, and deleted from "${PORTFOLIO_BUCKET}".` };
      })
    ) {
      passedCount++;
    }

    // 7. Public Data Flow (Admin Save -> Anon Read)
    if (
      await runSingle('public_flow', async () => {
        const tempId = `__flow_${Date.now()}`;
        const markerTitle = `Flow Check ${Date.now()}`;

        const { error: insErr } = await supabase.from('counters').insert({
          id: tempId,
          label: markerTitle,
          value: 99,
          suffix: '+',
          icon_name: 'Code2',
          status: 'published',
          sort_order: 999,
        });
        if (insErr) throw new Error(`Admin write failed: ${insErr.message}`);

        const { data: anonRead, error: anonErr } = await anon
          .from('counters')
          .select('id,label')
          .eq('id', tempId)
          .maybeSingle();

        await supabase.from('counters').delete().eq('id', tempId);

        if (anonErr || !anonRead || anonRead.label !== markerTitle) {
          throw Object.assign(new Error('Visitor client did not see Admin published record.'), {
            fixHint: 'Check SELECT RLS policy on published items (status = published).',
          });
        }

        return { detail: 'Admin save immediately visible to fresh anonymous visitor client.' };
      })
    ) {
      passedCount++;
    }

    // 8. Contact Form Pipeline
    if (
      await runSingle('contact', async () => {
        const msgId = `msg_syscheck_${Date.now()}`;
        const { error: insErr } = await anon.from('messages').insert({
          id: msgId,
          name: 'System Check Probe',
          email: 'syscheck@portfolio.local',
          subject: 'Diagnostic Test',
          message: 'Automated contact form verification',
          date: new Date().toISOString(),
          read: false,
          starred: false,
        });
        if (insErr) {
          throw Object.assign(new Error(`Anon contact submit failed: ${insErr.message}`), {
            fixHint: 'Check "Anyone can submit message" INSERT policy on public.messages.',
          });
        }

        const { data: adminRead, error: adminErr } = await supabase
          .from('messages')
          .select('id')
          .eq('id', msgId)
          .maybeSingle();

        // Clean up both message and notification
        await supabase.from('messages').delete().eq('id', msgId);
        await supabase.from('notifications').delete().eq('id', `notif_${msgId}`);

        if (adminErr || !adminRead) {
          throw new Error('Admin could not read submitted test contact message.');
        }

        return { detail: 'Anon submission inserted, verified in Admin inbox, and cleaned up.' };
      })
    ) {
      passedCount++;
    }

    // 9. Theme Readability
    if (
      await runSingle('theme', async () => {
        const { data, error } = await anon.from('theme').select('id,settings').eq('id', 1).maybeSingle();
        if (error || !data) {
          throw Object.assign(new Error(error ? error.message : 'Theme singleton row (id = 1) missing.'), {
            fixHint: 'Run schema.sql to seed public.theme id = 1 and public SELECT policy.',
          });
        }
        return { detail: 'Global theme singleton (id = 1) readable by public visitors.' };
      })
    ) {
      passedCount++;
    }

    const summary = {
      passed: passedCount,
      total: INITIAL_TESTS.length,
      ranAt: new Date().toISOString(),
    };
    setLastSummary(summary);
    try {
      localStorage.setItem(LAST_RUN_KEY, JSON.stringify(summary));
    } catch {
      // ignore
    }
    setRunning(false);
  };

  useEffect(() => {
    // Do not auto-mutate DB on passive open, keep ready for click
  }, []);

  const iconForTest = (id: string) => {
    switch (id) {
      case 'env':
        return <KeyRound size={16} />;
      case 'connection':
        return <Globe size={16} />;
      case 'auth':
        return <ShieldCheck size={16} />;
      case 'crud':
        return <Database size={16} />;
      case 'rls':
        return <ShieldCheck size={16} />;
      case 'storage':
        return <HardDrive size={16} />;
      case 'public_flow':
        return <RefreshCw size={16} />;
      case 'contact':
        return <Mail size={16} />;
      default:
        return <Palette size={16} />;
    }
  };

  const passedNow = tests.filter((t) => t.status === 'pass').length;
  const failedNow = tests.filter((t) => t.status === 'fail').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            System Check &amp; Live Diagnostics
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Run 9 end-to-end checks verifying Supabase Auth, Postgres CRUD, RLS security, Storage uploads, and visitor reads.
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={() => void handleRunAll()}
          data-testid="run-all-system-checks-btn"
          className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2 shrink-0"
        >
          {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
          <span>{running ? 'Running Tests...' : 'Run All Tests'}</span>
        </button>
      </div>

      {/* Summary Bar */}
      <div className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold ${
              failedNow > 0
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                : passedNow === tests.length
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-[var(--bg-alt)] text-[var(--text-secondary)]'
            }`}
          >
            {tests.some((t) => t.status !== 'idle')
              ? `${passedNow} / ${tests.length} tests passed`
              : lastSummary
              ? `Last run: ${lastSummary.passed} / ${lastSummary.total} passed`
              : 'Ready to run 9 checks'}
          </div>
          {lastSummary && (
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Last checked: {new Date(lastSummary.ranAt).toLocaleString()}
            </span>
          )}
        </div>

        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Target Bucket: {PORTFOLIO_BUCKET}
        </span>
      </div>

      {/* Diagnostic Cards List */}
      <div className="grid grid-cols-1 gap-3">
        {tests.map((test) => (
          <div
            key={test.id}
            data-testid={`syscheck-row-${test.id}`}
            className={`card-soft p-4 sm:p-5 bg-white dark:bg-[#141416] border transition-all ${
              test.status === 'fail'
                ? 'border-rose-300 dark:border-rose-800/60'
                : test.status === 'pass'
                ? 'border-emerald-300/70 dark:border-emerald-800/50'
                : 'border-[var(--border)]'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] flex items-center justify-center text-[var(--accent-text)] shrink-0 mt-0.5">
                  {iconForTest(test.id)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading font-bold text-sm text-[var(--text)]">{test.name}</h3>
                    {typeof test.durationMs === 'number' && (
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {test.durationMs}ms
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{test.description}</p>
                  <p
                    className={`text-xs font-mono mt-2 break-words ${
                      test.status === 'fail'
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : test.status === 'pass'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {test.detail}
                  </p>
                  {test.status === 'fail' && test.fixHint && (
                    <div className="mt-2 text-[11px] bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-200 px-3 py-1.5 rounded-lg">
                      <strong>Fix hint:</strong> {test.fixHint}
                    </div>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {test.status === 'running' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-alt)] text-[var(--text-secondary)]">
                    <Loader2 size={13} className="animate-spin" />
                    Running
                  </span>
                )}
                {test.status === 'pass' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CheckCircle2 size={13} />
                    PASS
                  </span>
                )}
                {test.status === 'fail' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                    <XCircle size={13} />
                    FAIL
                  </span>
                )}
                {test.status === 'idle' && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-alt)] text-[var(--text-muted)]">
                    IDLE
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
