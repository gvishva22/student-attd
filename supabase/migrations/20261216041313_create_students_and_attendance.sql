/*
# Student attendance tables

1. New Tables
- `students`: one row per student.
  - `id` (uuid, primary key, auto-generated)
  - `roll_no` (text, unique, not null) - student roll number
  - `name` (text, not null)
  - `created_at` (timestamp)
- `attendance`: one row per student per day, with a status column for each of the 5 subjects (OOP, DBMS, Java, Python, C++). Values are 'present' or 'absent'.
  - `id` (uuid, primary key)
  - `student_id` (uuid, foreign key to students, cascade delete)
  - `date` (date, not null) - the class day
  - `oops`, `dbs`, `java`, `python`, `cpp` (text, not null, default 'present')
  - `created_at` (timestamp)
  - UNIQUE(student_id, date) so a student can only have one record per day.
2. Security
- Enable RLS on both tables.
- Single-tenant app with no sign-in, so policies allow anon + authenticated CRUD (data is intentionally shared).
- Grant SELECT/INSERT/UPDATE/DELETE on both tables to anon + authenticated.
3. Notes
- Attendance percentage is computed in the frontend as (present days / total days) per subject and overall.
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_no text UNIQUE NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date date NOT NULL,
  oops text NOT NULL DEFAULT 'present' CHECK (oops IN ('present','absent')),
  dbs text NOT NULL DEFAULT 'present' CHECK (dbs IN ('present','absent')),
  java text NOT NULL DEFAULT 'present' CHECK (java IN ('present','absent')),
  python text NOT NULL DEFAULT 'present' CHECK (python IN ('present','absent')),
  cpp text NOT NULL DEFAULT 'present' CHECK (cpp IN ('present','absent')),
  created_at timestamptz DEFAULT now(),
  UNIQUE (student_id, date)
);

CREATE INDEX IF NOT EXISTS attendance_date_idx ON attendance (date);
CREATE INDEX IF NOT EXISTS attendance_student_idx ON attendance (student_id);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON students TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON attendance TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_students" ON students;
CREATE POLICY "anon_select_students" ON students FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_students" ON students;
CREATE POLICY "anon_insert_students" ON students FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_students" ON students;
CREATE POLICY "anon_update_students" ON students FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_students" ON students;
CREATE POLICY "anon_delete_students" ON students FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_attendance" ON attendance;
CREATE POLICY "anon_select_attendance" ON attendance FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_attendance" ON attendance;
CREATE POLICY "anon_insert_attendance" ON attendance FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_attendance" ON attendance;
CREATE POLICY "anon_update_attendance" ON attendance FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_attendance" ON attendance;
CREATE POLICY "anon_delete_attendance" ON attendance FOR DELETE
TO anon, authenticated USING (true);
