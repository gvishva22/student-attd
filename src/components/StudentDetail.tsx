import { useMemo, useState } from 'react';
import { SUBJECTS } from '@/lib/supabase';
import type { AttendanceRow, Student } from '@/lib/supabase';
import { ArrowLeft, Check, X, Minus } from 'lucide-react';
import StudentAvatar from '@/components/StudentAvatar';

interface StudentDetailProps {
  student: Student;
  rows: AttendanceRow[];
  onBack: () => void;
  onPhotoChange?: (url: string | null) => void;
}

const sortRows = (a: AttendanceRow, b: AttendanceRow) => a.date.localeCompare(b.date);

export default function StudentDetail({ student, rows, onBack, onPhotoChange }: StudentDetailProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const studentRows = useMemo(() => rows.filter((r) => r.student_id === student.id).sort(sortRows), [rows, student.id]);

  const perSubject = useMemo(
    () =>
      SUBJECTS.map((s) => {
        const held = studentRows.length;
        const present = studentRows.filter((r) => r[s.key] === 'present').length;
        return { key: s.key, label: s.label, full: s.full, held, present, percent: held ? Math.round((present / held) * 1000) / 10 : 0 };
      }),
    [studentRows]
  );

  const overallPresent = studentRows.reduce(
    (acc, r) => acc + SUBJECTS.filter((s) => r[s.key] === 'present').length,
    0
  );
  const overallHeld = studentRows.length * SUBJECTS.length;
  const overallPercent = overallHeld ? Math.round((overallPresent / overallHeld) * 1000) / 10 : 0;

  const visibleRows = subjectFilter === 'all' ? studentRows : studentRows;

  const pctColor = (p: number) => (p >= 75 ? 'text-emerald-400' : p >= 60 ? 'text-amber-400' : 'text-rose-400');
  const barColor = (p: number) => (p >= 75 ? 'bg-emerald-500' : p >= 60 ? 'bg-amber-500' : 'bg-rose-500');
  const cellIcon = (status: string | undefined) => {
    if (status === 'present') return <Check className="w-4 h-4 text-emerald-400" strokeWidth={3} />;
    if (status === 'absent') return <X className="w-4 h-4 text-rose-400" strokeWidth={3} />;
    return <Minus className="w-4 h-4 text-slate-600" />;
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 mb-6 text-sm text-slate-400 hover:text-emerald-300 transition-all duration-200 hover:-translate-x-1 animate-fade-in"
      >
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </button>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 mb-6 card-interactive animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <StudentAvatar student={student} size="lg" onPhotoChange={onPhotoChange} />
            <div>
              <h2 className="text-xl font-bold">{student.name}</h2>
              <p className="text-sm text-slate-400 font-mono">Register No: {student.roll_no}</p>
              <p className="text-xs text-slate-500 mt-1">Hover the photo to upload or change it</p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs uppercase tracking-wide text-slate-400">Overall Attendance</p>
            <p className={`text-3xl font-bold tabular-nums ${pctColor(overallPercent)}`}>{overallPercent}%</p>
            <p className="text-xs text-slate-500 tabular-nums">
              {overallPresent} of {overallHeld} subject-entries present · {studentRows.length} days recorded
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 mb-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
        <h3 className="text-lg font-semibold mb-4">Subject-wise Attendance</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {perSubject.map((s) => (
            <div
              key={s.key}
              className="rounded-xl border border-slate-800 bg-slate-900 p-4 card-interactive animate-fade-up"
              style={{ animationDelay: '150ms' }}
            >
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-medium text-sm">{s.label}</span>
                <span className={`text-sm font-semibold tabular-nums ${pctColor(s.percent)}`}>{s.percent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barColor(s.percent)}`}
                  style={{ width: `${Math.min(s.percent, 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {s.present} of {s.held} days present
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden animate-fade-up" style={{ animationDelay: '200ms' }}>
        <div className="p-6 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-lg font-semibold">Day-by-Day Record</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubjectFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                subjectFilter === 'all'
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                  : 'border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS.map((s) => (
              <button
                key={s.key}
                onClick={() => setSubjectFilter(s.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  subjectFilter === s.key
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : 'border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left">
                <th className="px-6 py-3 font-medium text-slate-400 text-xs uppercase tracking-wide">Date</th>
                <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                  {subjectFilter === 'all' ? 'OOP' : SUBJECTS.find((s) => s.key === subjectFilter)!.label}
                </th>
                <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                  {subjectFilter === 'all' ? 'DBMS' : '—'}
                </th>
                <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                  {subjectFilter === 'all' ? 'Java' : '—'}
                </th>
                <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                  {subjectFilter === 'all' ? 'Python' : '—'}
                </th>
                <th className="px-4 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                  {subjectFilter === 'all' ? 'C++' : '—'}
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No attendance recorded yet for this student. Mark attendance on the dashboard to build the history.
                  </td>
                </tr>
              )}
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-b border-slate-800/60 last:border-0 hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-3 font-medium text-slate-200 tabular-nums">{row.date}</td>
                  {subjectFilter === 'all' ? (
                    SUBJECTS.map((s) => (
                      <td key={s.key} className="px-4 py-3">
                        <div className="flex justify-center">{cellIcon(row[s.key])}</div>
                      </td>
                    ))
                  ) : (
                    <>
                      <td colSpan={5} className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-2 text-slate-300">
                          {cellIcon(row[subjectFilter as keyof AttendanceRow] as string | undefined)}
                          {row[subjectFilter as keyof AttendanceRow] === 'present'
                            ? 'Present'
                            : row[subjectFilter as keyof AttendanceRow] === 'absent'
                              ? 'Absent'
                              : 'Not marked'}
                        </span>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
