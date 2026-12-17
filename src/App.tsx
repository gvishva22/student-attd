import { useEffect, useState, useCallback } from 'react';
import { supabase, SUBJECTS, computeStats, todayISO } from '@/lib/supabase';
import type { Student, AttendanceRow, AttendanceStatus, SubjectKey } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import AuthScreen from '@/components/AuthScreen';
import StatCard from '@/components/StatCard';
import SubjectBar from '@/components/SubjectBar';
import MarkAttendance from '@/components/MarkAttendance';
import StudentTable from '@/components/StudentTable';
import StudentDetail from '@/components/StudentDetail';
import StudentAvatar from '@/components/StudentAvatar';
import { CalendarCheck, Users, Percent, Plus, X, UserPlus, Loader2, LogOut } from 'lucide-react';

export default function App() {
  const { session, profile, loading: authLoading, signOut } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDate, setActiveDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRoll, setNewRoll] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    setError(null);
    const [studentsRes, rowsRes] = await Promise.all([
      supabase.from('students').select('*').order('roll_no'),
      supabase.from('attendance').select('*'),
    ]);
    if (studentsRes.error || rowsRes.error) {
      setError(studentsRes.error?.message || rowsRes.error?.message || 'Failed to load data');
      setLoading(false);
      return;
    }
    setStudents(studentsRes.data ?? []);
    setRows(rowsRes.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const stats = computeStats(students, rows);

  const dayRows = rows.filter((r) => r.date === activeDate);
  const dayPresent = dayRows.reduce(
    (acc, r) => acc + SUBJECTS.filter((s) => r[s.key] === 'present').length,
    0
  );
  const dayTotal = dayRows.length * SUBJECTS.length;

  const setStatus = async (studentId: string, subject: SubjectKey, status: AttendanceStatus) => {
    const existing = dayRows.find((r) => r.student_id === studentId);
    setSaving(true);
    if (existing) {
      const { error: err } = await supabase
        .from('attendance')
        .update({ [subject]: status })
        .eq('id', existing.id);
      if (err) setError(err.message);
      else setRows((prev) => prev.map((r) => (r.id === existing.id ? { ...r, [subject]: status } : r)));
    } else {
      const { data, error: err } = await supabase
        .from('attendance')
        .insert({ student_id: studentId, date: activeDate, [subject]: status })
        .select()
        .single();
      if (err) setError(err.message);
      else if (data) setRows((prev) => [...prev, data as AttendanceRow]);
    }
    setSaving(false);
  };

  const markAll = async (status: AttendanceStatus) => {
    setSaving(true);
    const missing = students.filter((s) => !dayRows.some((r) => r.student_id === s.id));
    for (const s of missing) {
      const payload: Record<string, string> = {
        student_id: s.id,
        date: activeDate,
        oops: status,
        dbs: status,
        java: status,
        python: status,
        cpp: status,
      };
      const { data, error: err } = await supabase.from('attendance').insert(payload).select().single();
      if (err) {
        setError(err.message);
        break;
      }
      if (data) setRows((prev) => [...prev, data as AttendanceRow]);
    }
    for (const r of dayRows) {
      const changed = SUBJECTS.some((sub) => r[sub.key] !== status);
      if (!changed) continue;
      const { error: err } = await supabase
        .from('attendance')
        .update({ oops: status, dbs: status, java: status, python: status, cpp: status })
        .eq('id', r.id);
      if (err) setError(err.message);
      else
        setRows((prev) =>
          prev.map((row) =>
            row.id === r.id ? { ...row, oops: status, dbs: status, java: status, python: status, cpp: status } : row
          )
        );
    }
    setSaving(false);
  };

  const addStudent = async () => {
    if (!newName.trim() || !newRoll.trim()) return;
    setAddingStudent(true);
    const { data, error: err } = await supabase
      .from('students')
      .insert({ name: newName.trim(), roll_no: newRoll.trim() })
      .select()
      .single();
    setAddingStudent(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (data) setStudents((prev) => [...prev, data as Student].sort((a, b) => a.roll_no.localeCompare(b.roll_no)));
    setNewName('');
    setNewRoll('');
    setShowAddStudent(false);
  };

  const deleteStudent = async (id: string) => {
    const { error: err } = await supabase.from('students').delete().eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setRows((prev) => prev.filter((r) => r.student_id !== id));
  };

  const setStudentPhoto = async (id: string, url: string | null) => {
    const { error: err } = await supabase.from('students').update({ photo_url: url }).eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, photo_url: url } : s)));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
          <span className="text-lg">Checking your session…</span>
        </div>
      </div>
    );
  }

  if (!session) return <AuthScreen />;

  const pct = stats.overall.percent;
  const pctColor = pct >= 75 ? 'text-emerald-400' : pct >= 60 ? 'text-amber-400' : 'text-rose-400';

  const selectedStudent = students.find((s) => s.id === selectedStudentId) ?? null;

  if (selectedStudent) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-3xl animate-float-slower" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
          <StudentDetail
            student={selectedStudent}
            rows={rows}
            onBack={() => setSelectedStudentId(null)}
            onPhotoChange={(url) => setStudentPhoto(selectedStudent.id, url)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-3xl animate-float-slower" />
        <div className="absolute -bottom-40 left-1/4 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-3xl animate-float-slow" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center transition-all duration-300 hover:rotate-6 hover:scale-110 hover:shadow-lg hover:shadow-emerald-500/25 cursor-default">
              <CalendarCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Attendance{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">Hub</span>
              </h1>
              <p className="text-sm text-slate-400">Semester attendance for OOP · DBMS · Java · Python · C++</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-200">{profile?.full_name ?? 'Signed in'}</p>
              <button onClick={signOut} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-300 transition-colors">
                <LogOut className="w-3 h-3" /> Sign out
              </button>
            </div>
            <button
              onClick={signOut}
              className="sm:hidden rounded-lg p-2 border border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowAddStudent(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              <UserPlus className="w-4 h-4" />
              Add Student
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 animate-fade-up">
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss error">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div style={{ animationDelay: '0ms' }}>
            <StatCard icon={<Users className="w-5 h-5" />} label="Students" value={String(students.length)} tint="sky" />
          </div>
          <div style={{ animationDelay: '100ms' }}>
            <StatCard
              icon={<CalendarCheck className="w-5 h-5" />}
              label="Classes Marked"
              value={String(new Set(rows.map((r) => r.date)).size)}
              tint="violet"
            />
          </div>
          <div style={{ animationDelay: '200ms' }}>
            <StatCard
              icon={<Percent className="w-5 h-5" />}
              label="Overall Attendance"
              value={`${pct}%`}
              valueClass={pctColor}
              tint="emerald"
            />
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur card-interactive animate-fade-up" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold">Attendance by Subject</h2>
            <span className="text-xs text-slate-400">
              {stats.overall.present} of {stats.overall.held} total class-sessions attended
            </span>
          </div>
          <div className="space-y-4">
            {stats.subjects.map((s) => (
              <SubjectBar key={s.key} stat={s} />
            ))}
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur overflow-hidden card-interactive animate-fade-up" style={{ animationDelay: '250ms' }}>
          <div className="p-6 pb-4 border-b border-slate-800">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold mb-1">Mark Today's Attendance</h2>
                <p className="text-sm text-slate-400">
                  {dayRows.length > 0
                    ? `${dayPresent} of ${dayTotal} subject-entries marked present for this day`
                    : 'No attendance recorded yet for this day'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="date"
                  value={activeDate}
                  onChange={(e) => setActiveDate(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  onClick={() => markAll('present')}
                  disabled={saving || students.length === 0}
                  className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors disabled:opacity-40"
                >
                  All Present
                </button>
                <button
                  onClick={() => markAll('absent')}
                  disabled={saving || students.length === 0}
                  className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/25 transition-colors disabled:opacity-40"
                >
                  All Absent
                </button>
              </div>
            </div>
          </div>
          <MarkAttendance
            students={students}
            dayRows={dayRows}
            activeDate={activeDate}
            saving={saving}
            onSetStatus={setStatus}
          />
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur overflow-hidden card-interactive animate-fade-up" style={{ animationDelay: '350ms' }}>
          <div className="p-6 pb-4">
            <h2 className="text-lg font-semibold mb-1">Student Reports</h2>
            <p className="text-sm text-slate-400">Per-student attendance percentage across all subjects</p>
          </div>
          <StudentTable perStudent={stats.perStudent} onDelete={deleteStudent} onSelect={setSelectedStudentId} />
        </section>
      </div>

      {showAddStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">Add Student</h3>
              <button
                onClick={() => setShowAddStudent(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Roll Number</label>
                <input
                  value={newRoll}
                  onChange={(e) => setNewRoll(e.target.value)}
                  placeholder="e.g. S006"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ananya Rao"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                onClick={addStudent}
                disabled={addingStudent || !newName.trim() || !newRoll.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400 transition-colors disabled:opacity-40"
              >
                {addingStudent ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
