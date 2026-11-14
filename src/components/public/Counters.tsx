import React, { useEffect, useState, useRef } from 'react';
import { Counter } from '../../types';
import { Clock, FolderGit2, Code2, GitCommit, Users2, Activity, Trophy } from 'lucide-react';

interface CountersProps {
  counters: Counter[];
}

export const Counters: React.FC<CountersProps> = ({ counters }) => {
  const publishedCounters = counters.filter((c) => c.status === 'published');
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const getIcon = (name: string) => {
    switch (name) {
      case 'Clock':
        return <Clock size={22} className="text-[var(--accent)]" />;
      case 'FolderGit2':
        return <FolderGit2 size={22} className="text-[var(--accent)]" />;
      case 'Code2':
        return <Code2 size={22} className="text-[var(--accent)]" />;
      case 'GitCommit':
        return <GitCommit size={22} className="text-[var(--accent)]" />;
      case 'Users2':
        return <Users2 size={22} className="text-[var(--accent)]" />;
      case 'Activity':
        return <Activity size={22} className="text-[var(--accent)]" />;
      default:
        return <Trophy size={22} className="text-[var(--accent)]" />;
    }
  };

  return (
    <section ref={containerRef} data-testid="counters-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {publishedCounters.map((item) => (
            <CounterCard key={item.id} counter={item} active={isInView} icon={getIcon(item.icon_name)} />
          ))}
        </div>
      </div>
    </section>
  );
};

const CounterCard: React.FC<{ counter: Counter; active: boolean; icon: React.ReactNode }> = ({
  counter,
  active,
  icon,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    const duration = 1800; // ms
    const target = counter.value;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(ease * target);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    requestAnimationFrame(step);
  }, [active, counter.value]);

  return (
    <div className="card-soft p-5 bg-white dark:bg-[#141416] border border-[var(--border)] flex flex-col items-start justify-between min-h-[140px] hover:border-[var(--accent)] transition-all">
      <div className="w-9 h-9 rounded-xl bg-[var(--accent-light)] flex items-center justify-center mb-4">
        {icon}
      </div>
      <div>
        <div className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tracking-tight">
          {counter.prefix}
          {displayValue}
          {counter.suffix}
        </div>
        <div className="text-[11px] uppercase tracking-[0.15em] font-mono text-[var(--text-muted)] font-semibold mt-1">
          {counter.label}
        </div>
      </div>
    </div>
  );
};
