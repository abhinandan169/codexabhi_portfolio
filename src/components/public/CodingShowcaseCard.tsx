import React, { useEffect, useRef, useState } from 'react';
import { Terminal, CheckCircle2, Play } from 'lucide-react';
import { Tilt3D } from '../common/MotionPrimitives';
import { useDeviceMotionPrefs } from '../../hooks/usePortfolioEffects';

interface CodeSnippet {
  id: 'python' | 'dsa' | 'sql';
  file: string;
  label: string;
  lines: string[];
  output: string;
}

const SNIPPETS: CodeSnippet[] = [
  {
    id: 'python',
    file: 'engineer.py',
    label: 'Python',
    lines: [
      'class Developer:',
      '  def __init__(self, name):',
      '    self.stack = ["Python", "SQL", "DSA"]',
      '  def ship(self) -> str:',
      '    return "Clean, reliable code"',
    ],
    output: '✓ Ready for Software Engineering roles',
  },
  {
    id: 'dsa',
    file: 'two_sum.py',
    label: 'DSA',
    lines: [
      'def two_sum(nums: list[int], target: int):',
      '  seen = {}  # O(n) hash lookup',
      '  for i, n in enumerate(nums):',
      '    if target - n in seen:',
      '      return [seen[target - n], i]',
      '    seen[n] = i',
    ],
    output: '✓ Accepted · Runtime 0.02 ms · O(n)',
  },
  {
    id: 'sql',
    file: 'projects.sql',
    label: 'SQL',
    lines: [
      'SELECT title, category, stars',
      'FROM portfolio_projects',
      'WHERE status = \'published\'',
      'ORDER BY pinned DESC, stars DESC',
      'LIMIT 3;',
    ],
    output: '✓ 3 rows returned cleanly',
  },
];

export const CodingShowcaseCard: React.FC = () => {
  const { canAnimate } = useDeviceMotionPrefs();
  const [activeIdx, setActiveIdx] = useState(0);
  const [charCount, setCharCount] = useState(() => (canAnimate ? 0 : 9999));
  const [inView, setInView] = useState(true);
  const cardHostRef = useRef<HTMLDivElement>(null);

  const snippet = SNIPPETS[activeIdx];
  const fullText = snippet.lines.join('\n');

  useEffect(() => {
    const el = cardHostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const nextCount = canAnimate ? 0 : fullText.length;
    const id = window.setTimeout(() => setCharCount(nextCount), 0);
    return () => window.clearTimeout(id);
  }, [activeIdx, canAnimate, fullText.length]);

  useEffect(() => {
    if (!canAnimate || !inView) return;

    if (charCount < fullText.length) {
      const timer = window.setTimeout(() => {
        setCharCount((c) => Math.min(fullText.length, c + 2));
      }, 26);
      return () => window.clearTimeout(timer);
    }

    const cycleTimer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % SNIPPETS.length);
    }, 3400);
    return () => window.clearTimeout(cycleTimer);
  }, [canAnimate, inView, charCount, fullText.length]);

  const visibleCode = canAnimate ? fullText.slice(0, charCount) : fullText;
  const visibleLines = visibleCode.split('\n');
  const isComplete = charCount >= fullText.length;

  return (
    <div ref={cardHostRef} className="w-full max-w-[340px] sm:max-w-[380px] mt-7 relative z-10">
      <Tilt3D
        data-testid="hero-coding-card"
        maxDeg={7}
        liftPx={4}
        glareOpacity={0.14}
        className="card-soft glow-card bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-xl"
      >
        <div className="overflow-hidden rounded-[inherit]">
          {/* Window Header */}
          <div className="px-3.5 py-2.5 bg-[var(--bg-alt)] border-b border-[var(--border)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] opacity-85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--glow-2)] opacity-85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)]" />
              </div>
              <span className="text-[11px] font-mono font-semibold text-[var(--text-secondary)] truncate flex items-center gap-1">
                <Terminal size={12} className="text-[var(--accent)] shrink-0" />
                <span>{snippet.file}</span>
              </span>
            </div>

            {/* Language Tabs */}
            <div className="flex items-center gap-1 shrink-0">
              {SNIPPETS.map((s, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setCharCount(canAnimate ? 0 : s.lines.join('\n').length);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-light)] text-[var(--accent-text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Body (fixed height prevents any layout shift while typing) */}
          <div className="px-3.5 py-3 font-mono text-[11px] sm:text-xs leading-[1.6] h-[132px] overflow-hidden bg-[var(--bg)] text-[var(--text)]">
            {Array.from({ length: 6 }).map((_, lineIdx) => {
              const lineText = visibleLines[lineIdx];
              const isCurrentLine =
                canAnimate &&
                !isComplete &&
                lineIdx === visibleLines.length - 1;

              return (
                <div key={lineIdx} className="flex items-start gap-2.5 min-h-[1.2rem]">
                  <span className="w-3.5 text-right text-[10px] text-[var(--text-muted)] select-none shrink-0 pt-[1px]">
                    {lineIdx + 1}
                  </span>
                  <span className="whitespace-pre text-[var(--text)] truncate">
                    {lineText !== undefined ? formatLineTokens(lineText) : ''}
                    {isCurrentLine && (
                      <span
                        aria-hidden="true"
                        className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[var(--accent)] animate-pulse"
                      />
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Execution Footer */}
          <div className="px-3.5 py-2 bg-[var(--bg-alt)] border-t border-[var(--border-soft)] flex items-center justify-between gap-2 text-[10px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] truncate">
              {isComplete ? (
                <>
                  <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                  <span className="truncate">{snippet.output}</span>
                </>
              ) : (
                <>
                  <Play size={11} className="text-[var(--accent)] shrink-0" />
                  <span>Executing {snippet.file}...</span>
                </>
              )}
            </span>
            <span className="text-[var(--accent-text)] font-bold shrink-0">3D</span>
          </div>
        </div>
      </Tilt3D>
    </div>
  );
};

function formatLineTokens(line: string): React.ReactNode {
  const kwMatch = line.match(/^(\s*)(def|class|for|if|return|SELECT|FROM|WHERE|ORDER BY|LIMIT)\b(.*)$/);
  if (kwMatch) {
    return (
      <>
        {kwMatch[1]}
        <span className="text-[var(--accent-text)] font-semibold">{kwMatch[2]}</span>
        <span className="text-[var(--text)]">{kwMatch[3]}</span>
      </>
    );
  }
  const commentIdx = line.indexOf('#');
  if (commentIdx >= 0) {
    return (
      <>
        <span>{line.slice(0, commentIdx)}</span>
        <span className="text-[var(--text-muted)] italic">{line.slice(commentIdx)}</span>
      </>
    );
  }
  return line;
}
