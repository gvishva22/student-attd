import { useEffect, useState } from 'react';
import type { SubjectStat } from '@/lib/supabase';

function barColor(percent: number) {
  if (percent >= 75) return 'bg-emerald-500';
  if (percent >= 60) return 'bg-amber-500';
  return 'bg-rose-500';
}

function textColor(percent: number) {
  if (percent >= 75) return 'text-emerald-400';
  if (percent >= 60) return 'text-amber-400';
  return 'text-rose-400';
}

export default function SubjectBar({ stat }: { stat: SubjectStat }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="group">
      <div className="flex items-baseline justify-between mb-1.5">
        <div className="flex items-baseline gap-2">
          <span className="font-medium text-sm transition-colors group-hover:text-emerald-300">{stat.label}</span>
          <span className="text-xs text-slate-500 hidden sm:inline">{stat.full}</span>
        </div>
        <span className={`text-sm font-semibold tabular-nums ${textColor(stat.percent)}`}>
          {stat.percent}%
          <span className="ml-2 text-xs font-normal text-slate-500">
            {stat.present}/{stat.held} classes
          </span>
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className={`relative h-full rounded-full transition-all duration-1000 ease-out ${barColor(stat.percent)}`}
          style={{ width: mounted ? `${Math.min(stat.percent, 100)}%` : '0%' }}
        >
          <span className="absolute inset-0 overflow-hidden rounded-full">
            <span className="absolute inset-y-0 w-1/3 animate-shimmer animate-shimmer-line" />
          </span>
        </div>
      </div>
    </div>
  );
}
