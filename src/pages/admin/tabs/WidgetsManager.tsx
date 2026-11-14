import React, { useState } from 'react';
import { WidgetSettings } from '../../../types';
import { api } from '../../../services/api';
import { toast } from 'sonner';
import { Github, Activity, Save, Loader2 } from 'lucide-react';

interface WidgetsManagerProps {
  widgets: WidgetSettings;
  onUpdate: (updated: WidgetSettings) => void;
}

export const WidgetsManager: React.FC<WidgetsManagerProps> = ({ widgets, onUpdate }) => {
  const [prevWidgets, setPrevWidgets] = useState<WidgetSettings>(widgets);
  const [current, setCurrent] = useState<WidgetSettings>(widgets);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  if (prevWidgets !== widgets) {
    setPrevWidgets(widgets);
    setCurrent(widgets);
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateWidgets(current);
      onUpdate(updated);
      setIsSaved(true);
      toast.success('Widget settings saved!');
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save widget settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            GitHub &amp; Live Card
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Control what shows in your GitHub section and floating live status card.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          data-testid="save-widgets-btn"
          className="btn-primary text-xs !py-2.5 !px-5 flex items-center gap-2"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          <span>{saving ? 'Saving...' : isSaved ? 'Saved!' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* GitHub Section Settings */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Github size={20} className="text-[var(--accent)]" />
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              GitHub Activity
            </h3>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
              GitHub Username
            </label>
            <input
              type="text"
              value={current.githubUsername}
              onChange={(e) => setCurrent({ ...current, githubUsername: e.target.value })}
              placeholder="abhinandan169"
              className="input-x text-sm font-mono"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Enabled</span>
              <input
                type="checkbox"
                checked={current.githubEnabled !== false}
                onChange={(e) => setCurrent({ ...current, githubEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Show Stats</span>
              <input
                type="checkbox"
                checked={current.showStats}
                onChange={(e) => setCurrent({ ...current, showStats: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Show Streak</span>
              <input
                type="checkbox"
                checked={current.showStreak !== false}
                onChange={(e) => setCurrent({ ...current, showStreak: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Show Calendar</span>
              <input
                type="checkbox"
                checked={current.showCalendar}
                onChange={(e) => setCurrent({ ...current, showCalendar: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-semibold text-[var(--text)]">Show Languages</span>
              <input
                type="checkbox"
                checked={current.showLanguages}
                onChange={(e) => setCurrent({ ...current, showLanguages: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
            </label>
          </div>
        </div>

        {/* Floating Live Info Card Settings */}
        <div className="card-soft p-6 bg-white dark:bg-[#141416] border border-[var(--border)] space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={20} className="text-emerald-500" />
            <h3 className="font-heading font-bold text-base text-[var(--text)]">
              Floating Status Card
            </h3>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
            <span className="text-xs font-semibold text-[var(--text)]">
              Show green &quot;Available&quot; dot
            </span>
            <input
              type="checkbox"
              checked={current.liveInfoOnline}
              onChange={(e) => setCurrent({ ...current, liveInfoOnline: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)] rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] cursor-pointer">
            <span className="text-xs font-semibold text-[var(--text)]">
              Let visitors close the card
            </span>
            <input
              type="checkbox"
              checked={current.liveInfoDismissible}
              onChange={(e) => setCurrent({ ...current, liveInfoDismissible: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)] rounded"
            />
          </label>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
              Last Updated Text
            </label>
            <input
              type="text"
              value={current.liveInfoLastUpdated}
              onChange={(e) => setCurrent({ ...current, liveInfoLastUpdated: e.target.value })}
              className="input-x text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
