import { useMemo, useState } from 'react';
import { SUBJECTS } from '@/lib/supabase';
import type { StudentStat, SubjectKey } from '@/lib/supabase';
import { Trash2, Eye, Search, X } from 'lucide-react';
import StudentAvatar from '@/components/StudentAvatar';

function pctColor(percent: number) {
  if (percent >= 75) return 'text-emerald-400';
  if (percent >= 60) return 'text-amber-400';
  return 'text-rose-400';
}

export default function StudentTable({
  perStudent,
  onDelete,
  onSelect,
}: {
  perStudent: StudentStat[];
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectKey | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return perStudent.filter(
      (ps) =>
        ps.student.name.toLowerCase().includes(q) ||
        ps.student.roll_no.toLowerCase().includes(q)
    );
  }, [perStudent, query]);

  if (perStudent.length === 0) {
    return (
      <div className="px-6 pb-6 text-sm text-slate-400">
        Student reports will appear here once you add students and mark attendance.
      </div>
    );
  }

  const subjectColumn = SUBJECTS.find((s) => s.key === subjectFilter);

  return (
    <div>
      <div className="px-6 pb-4 flex flex-col lg:flex-row lg:items-center gap-3 animate-fade-in">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or register number…"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 pl-9 pr-9 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:text-slate-200 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={subjectFilter === 'all'} onClick={() => setSubjectFilter('all')}>
            All Subjects
          </FilterChip>
          {SUBJECTS.map((s) => (
            <FilterChip key={s.key} active={subjectFilter === s.key} onClick={() => setSubjectFilter(s.key)}>
              {s.label}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-left">
              <th className="px-6 py-3 font-medium text-slate-400 text-xs uppercase tracking-wide">Roll No</th>
              <th className="px-4 py-3 font-medium text-slate-400 text-xs uppercase tracking-wide">Student</th>
              {SUBJECTS.map((s) => (
                <th
                  key={s.key}
                  className={`px-3 py-3 text-center font-medium text-xs uppercase tracking-wide transition-colors ${
                    subjectFilter === s.key ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </th>
              ))}
              <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                {subjectFilter === 'all' ? 'Overall' : `${subjectColumn?.label} Only`}
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-slate-400 animate-fade-in">
                  No students match "{query}". Try a different name or register number.
                </td>
              </tr>
            )}
            {filtered.map((ps, index) => {
              const shown =
                subjectFilter === 'all'
                  ? ps.overall
                  : {
                      ...ps.subjects.find((s) => s.key === subjectFilter)!,
                      held: ps.subjects.find((s) => s.key === subjectFilter)!.held,
                    };
              return (
                <tr
                  key={ps.student.id}
                  className="border-b border-slate-800/60 last:border-0 hover:bg-slate-800/40 transition-all duration-200 animate-fade-up"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <td className="px-6 py-3 font-mono text-xs text-slate-400">{ps.student.roll_no}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <StudentAvatar student={ps.student} />
                      <span className="font-medium text-slate-200">{ps.student.name}</span>
                    </div>
                  </td>
                  {ps.subjects.map((s) => (
                    <td
                      key={s.key}
                      className={`px-3 py-3 text-center rounded-sm transition-colors ${
                        subjectFilter === s.key ? 'bg-emerald-500/5' : ''
                      }`}
                    >
                      <span className={`font-semibold tabular-nums ${pctColor(s.percent)}`}>{s.percent}%</span>
                      <span className="block text-[11px] text-slate-500 tabular-nums">
                        {s.present}/{s.held}
                      </span>
                    </td>
                  ))}
                  <td className="px-4 py-3 text-center">
                    <span className={`text-base font-bold tabular-nums ${pctColor(shown.percent)}`}>
                      {shown.percent}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onSelect(ps.student.id)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-sky-500/10 hover:text-sky-400 hover:scale-110 transition-all duration-150"
                        aria-label={`View details for ${ps.student.name}`}
                        title="View day-by-day and subject-wise attendance"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(ps.student.id)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 hover:scale-110 transition-all duration-150"
                        aria-label={`Delete ${ps.student.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-all duration-200 active:scale-95 ${
        active
          ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25 scale-[1.03]'
          : 'border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
      }`}
    >
      {children}
    </button>
  );
}
