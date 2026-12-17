import { SUBJECTS } from '@/lib/supabase';
import type { Student, AttendanceRow, AttendanceStatus, SubjectKey } from '@/lib/supabase';
import { Check, X, Minus } from 'lucide-react';

interface MarkAttendanceProps {
  students: Student[];
  dayRows: AttendanceRow[];
  activeDate: string;
  saving: boolean;
  onSetStatus: (studentId: string, subject: SubjectKey, status: AttendanceStatus) => void;
}

function StatusButton({
  status,
  current,
  disabled,
  onClick,
}: {
  status: AttendanceStatus;
  current: AttendanceStatus | undefined;
  disabled: boolean;
  onClick: () => void;
}) {
  const active = current === status;
  const base = 'inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-150 hover:scale-110 active:scale-90';
  const styles = active
    ? status === 'present'
      ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30'
      : 'bg-rose-500 border-rose-400 text-slate-950 shadow-md shadow-rose-500/30'
    : 'border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300 bg-slate-900';
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles} disabled:opacity-40`} aria-label={status}>
      {active ? (
        status === 'present' ? (
          <Check className="w-4 h-4 animate-pop" strokeWidth={3} />
        ) : (
          <X className="w-4 h-4 animate-pop" strokeWidth={3} />
        )
      ) : (
        <Minus className="w-3.5 h-3.5 opacity-40" />
      )}
    </button>
  );
}

export default function MarkAttendance({ students, dayRows, activeDate, saving, onSetStatus }: MarkAttendanceProps) {
  if (students.length === 0) {
    return (
      <div className="px-6 pb-6 pt-2 text-sm text-slate-400">
        No students yet — add one with the "Add Student" button to start marking attendance.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-left">
            <th className="px-6 py-3 font-medium text-slate-400 text-xs uppercase tracking-wide">Roll No</th>
            <th className="px-4 py-3 font-medium text-slate-400 text-xs uppercase tracking-wide">Student</th>
            {SUBJECTS.map((s) => (
              <th key={s.key} className="px-2 py-3 text-center font-medium text-slate-400 text-xs uppercase tracking-wide">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const row = dayRows.find((r) => r.student_id === student.id);
            return (
              <tr
                key={student.id}
                className="border-b border-slate-800/60 last:border-0 hover:bg-slate-800/40 transition-all duration-200 hover:shadow-[inset_2px_0_0_0] hover:shadow-emerald-500/60 animate-fade-up"
              >
                <td className="px-6 py-3 font-mono text-xs text-slate-400">{student.roll_no}</td>
                <td className="px-4 py-3 font-medium text-slate-200">{student.name}</td>
                {SUBJECTS.map((s) => (
                  <td key={s.key} className="px-2 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <StatusButton
                        status="present"
                        current={row?.[s.key]}
                        disabled={saving}
                        onClick={() => onSetStatus(student.id, s.key, 'present')}
                      />
                      <StatusButton
                        status="absent"
                        current={row?.[s.key]}
                        disabled={saving}
                        onClick={() => onSetStatus(student.id, s.key, 'absent')}
                      />
                    </div>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="px-6 py-4 text-xs text-slate-500">
        Showing attendance for {activeDate}. A green check marks the subject present; a red X marks it absent. Every
        subject must be marked for the day to count.
      </p>
    </div>
  );
}
