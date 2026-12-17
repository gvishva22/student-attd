import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type AttendanceStatus = 'present' | 'absent';

export interface Student {
  id: string;
  roll_no: string;
  name: string;
  photo_url?: string | null;
  created_at: string;
}

export interface AttendanceRow {
  id: string;
  student_id: string;
  date: string;
  oops: AttendanceStatus;
  dbs: AttendanceStatus;
  java: AttendanceStatus;
  python: AttendanceStatus;
  cpp: AttendanceStatus;
}

export const SUBJECTS = [
  { key: 'oops', label: 'OOP', full: 'Object Oriented Programming', color: 'emerald' },
  { key: 'dbs', label: 'DBMS', full: 'Database Systems', color: 'sky' },
  { key: 'java', label: 'Java', full: 'Java Programming', color: 'amber' },
  { key: 'python', label: 'Python', full: 'Python Programming', color: 'rose' },
  { key: 'cpp', label: 'C++', full: 'C++ Programming', color: 'violet' },
] as const;

export type SubjectKey = (typeof SUBJECTS)[number]['key'];

export interface SubjectStat {
  key: SubjectKey;
  label: string;
  full: string;
  held: number;
  present: number;
  percent: number;
}

export interface OverallStat {
  held: number;
  present: number;
  percent: number;
}

export interface StudentStat {
  student: Student;
  overall: OverallStat;
  subjects: SubjectStat[];
}

export function computeStats(students: Student[], rows: AttendanceRow[]): {
  subjects: SubjectStat[];
  overall: OverallStat;
  perStudent: StudentStat[];
} {
  const subjectAgg: Record<string, { held: number; present: number }> = {};
  SUBJECTS.forEach((s) => (subjectAgg[s.key] = { held: 0, present: 0 }));
  const overall = { held: 0, present: 0 };

  const studentAgg = new Map<string, { subjects: Record<string, { held: number; present: number }>; overall: { held: number; present: number } }>();
  students.forEach((st) => {
    const subjects: Record<string, { held: number; present: number }> = {};
    SUBJECTS.forEach((s) => (subjects[s.key] = { held: 0, present: 0 }));
    studentAgg.set(st.id, { subjects, overall: { held: 0, present: 0 } });
  });

  for (const row of rows) {
    const agg = studentAgg.get(row.student_id);
    for (const s of SUBJECTS) {
      const status = row[s.key];
      if (status !== 'present' && status !== 'absent') continue;
      subjectAgg[s.key].held += 1;
      overall.held += 1;
      if (agg) {
        agg.subjects[s.key].held += 1;
        agg.overall.held += 1;
      }
      if (status === 'present') {
        subjectAgg[s.key].present += 1;
        overall.present += 1;
        if (agg) {
          agg.subjects[s.key].present += 1;
          agg.overall.present += 1;
        }
      }
    }
  }

  const pct = (p: number, h: number) => (h === 0 ? 0 : Math.round((p / h) * 1000) / 10);

  const subjects: SubjectStat[] = SUBJECTS.map((s) => ({
    key: s.key,
    label: s.label,
    full: s.full,
    held: subjectAgg[s.key].held,
    present: subjectAgg[s.key].present,
    percent: pct(subjectAgg[s.key].present, subjectAgg[s.key].held),
  }));

  const perStudent: StudentStat[] = students
    .map((student) => {
      const agg = studentAgg.get(student.id)!;
      return {
        student,
        overall: { ...agg.overall, percent: pct(agg.overall.present, agg.overall.held) },
        subjects: SUBJECTS.map((s) => ({
          key: s.key,
          label: s.label,
          full: s.full,
          held: agg.subjects[s.key].held,
          present: agg.subjects[s.key].present,
          percent: pct(agg.subjects[s.key].present, agg.subjects[s.key].held),
        })),
      };
    })
    .sort((a, b) => a.student.roll_no.localeCompare(b.student.roll_no));

  return { subjects, overall: { ...overall, percent: pct(overall.present, overall.held) }, perStudent };
}

export function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
