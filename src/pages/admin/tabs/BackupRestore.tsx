import React, { useState } from 'react';
import { api, validateBackupPayload, BackupValidationResult } from '../../../services/api';
import { toast } from 'sonner';
import { Download, Upload, AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

interface BackupRestoreProps {
  onRefreshAll: () => Promise<void> | void;
}

export const BackupRestore: React.FC<BackupRestoreProps> = ({ onRefreshAll }) => {
  const [restoreJson, setRestoreJson] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [importModal, setImportModal] = useState<{
    open: boolean;
    mode: 'merge' | 'replace';
    summary: BackupValidationResult['summary'];
  }>({ open: false, mode: 'merge', summary: undefined });
  const [busy, setBusy] = useState<'export' | 'restore' | 'reset' | null>(null);

  const handleDownloadBackup = async () => {
    setBusy('export');
    try {
      const jsonStr = await api.exportBackup();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `portfolio-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Backup JSON created and downloaded!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to export backup.');
    } finally {
      setBusy(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setRestoreJson(content);
      toast.info(`Loaded ${file.name} into restore preview.`);
    };
    reader.readAsText(file);
  };

  const handlePrepareRestore = () => {
    const check = validateBackupPayload(restoreJson);
    if (!check.valid) {
      toast.error(check.error || 'Invalid backup JSON.');
      return;
    }
    setImportModal({ open: true, mode: 'merge', summary: check.summary });
  };

  const handleConfirmRestore = async () => {
    setBusy('restore');
    try {
      const res = await api.importBackup(restoreJson, importModal.mode);
      if (res.success) {
        toast.success(`Backup restored (${importModal.mode} mode) into Supabase database!`);
        setImportModal((prev) => ({ ...prev, open: false }));
        await onRefreshAll();
        setRestoreJson('');
      } else {
        toast.error(res.error || 'Failed to restore backup.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to restore backup.');
    } finally {
      setBusy(null);
    }
  };

  const handleFactoryReset = async () => {
    setBusy('reset');
    try {
      await api.resetDefaults();
      await onRefreshAll();
      setResetConfirmOpen(false);
      toast.success('Reset singleton portfolio settings to pristine default state!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reset defaults.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="pb-6 border-b border-[var(--border)]">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
          Backup, Restore & Data Migration
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Export your complete portfolio CMS database as a JSON bundle or restore from an existing archive.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Export Card */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center mb-4">
              <Download size={24} />
            </div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-2">
              Export System Archive
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
              Downloads a complete JSON snapshot containing all profiles, projects, skills, certificates, testimonials, appearance settings, and widget configurations.
            </p>
          </div>

          <button
            onClick={() => void handleDownloadBackup()}
            disabled={busy !== null}
            data-testid="export-backup-btn"
            className="btn-primary text-xs !py-3 flex items-center justify-center gap-2"
          >
            {busy === 'export' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            <span>{busy === 'export' ? 'Exporting...' : 'Download JSON Backup File'}</span>
          </button>
        </div>

        {/* Import & Restore Card */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <Upload size={24} />
            </div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-2">
              Restore from Backup
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
              Select or paste an exported JSON file to restore your portfolio configuration.
            </p>

            <div className="mb-4">
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="text-xs text-[var(--text-secondary)] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[var(--accent-light)] file:text-[var(--accent)] cursor-pointer"
              />
            </div>

            <textarea
              rows={4}
              placeholder="Or paste JSON content directly here..."
              value={restoreJson}
              onChange={(e) => setRestoreJson(e.target.value)}
              className="input-x text-xs font-mono resize-none mb-4"
            />
          </div>

          <button
            type="button"
            onClick={handlePrepareRestore}
            disabled={busy !== null}
            data-testid="apply-restore-btn"
            className="btn-secondary text-xs !py-3 flex items-center justify-center gap-2"
          >
            {busy === 'restore' ? (
              <Loader2 size={16} className="animate-spin text-[var(--accent)]" />
            ) : (
              <CheckCircle2 size={16} className="text-emerald-500" />
            )}
            <span>{busy === 'restore' ? 'Restoring to Supabase...' : 'Restore & Apply JSON Data'}</span>
          </button>
        </div>
      </div>

      {/* Danger Zone: Factory Reset */}
      <div className="card-soft p-6 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8">
        <div>
          <h3 className="font-heading font-bold text-base text-rose-700 dark:text-rose-400 mb-1 flex items-center gap-2">
            <AlertTriangle size={18} />
            <span>Factory Reset All CMS Data</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Restores the default singleton profile, theme, sections, and widget configuration.
          </p>
        </div>

        <button
          onClick={() => setResetConfirmOpen(true)}
          disabled={busy !== null}
          data-testid="factory-reset-btn"
          className="px-4 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors shrink-0 disabled:opacity-50"
        >
          Reset to Factory Defaults
        </button>
      </div>

      {/* Backup Import Mode Confirmation Modal */}
      {importModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="card-soft max-w-md w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              disabled={busy === 'restore'}
              onClick={() => setImportModal((prev) => ({ ...prev, open: false }))}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>

            <div>
              <h3 className="font-heading font-bold text-lg text-[var(--text)]">
                Confirm Backup Import
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                JSON validated ({importModal.summary?.projects ?? 0} projects,{' '}
                {importModal.summary?.blogPosts ?? 0} articles,{' '}
                {importModal.summary?.skills ?? 0} skills). Choose how to apply it:
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] cursor-pointer">
                <input
                  type="radio"
                  name="import_mode"
                  checked={importModal.mode === 'merge'}
                  onChange={() => setImportModal((prev) => ({ ...prev, mode: 'merge' }))}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div>
                  <span className="text-xs font-bold text-[var(--text)] block">
                    Merge with existing data
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Updates settings and adds or updates matching items without deleting other rows.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] cursor-pointer">
                <input
                  type="radio"
                  name="import_mode"
                  checked={importModal.mode === 'replace'}
                  onChange={() => setImportModal((prev) => ({ ...prev, mode: 'replace' }))}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 block">
                    Replace all collections
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Clears existing collection tables first, then restores everything strictly from this backup.
                  </span>
                </div>
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-soft)]">
              <button
                type="button"
                disabled={busy === 'restore'}
                onClick={() => setImportModal((prev) => ({ ...prev, open: false }))}
                className="btn-secondary text-xs !py-2 !px-4"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy === 'restore'}
                onClick={() => void handleConfirmRestore()}
                className="btn-primary text-xs !py-2 !px-4 inline-flex items-center gap-1.5"
              >
                {busy === 'restore' && <Loader2 size={13} className="animate-spin" />}
                <span>{busy === 'restore' ? 'Restoring...' : 'Confirm Import'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        loading={busy === 'reset'}
        title="Confirm Factory Reset"
        message="This will reset all your portfolio content, projects, and themes back to the original seed data. Proceed?"
        confirmLabel="Reset Everything"
        onConfirm={handleFactoryReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
};
