/*
# Add user profiles and restrict attendance data to signed-in users

1. New Tables
- `profiles`: one row per signed-in teacher/administrator.
  - `id` (uuid, primary key, defaults to the authenticated user's id from auth.users)
  - `full_name` (text, not null) - collected at registration
  - `dob` (date, nullable) - date of birth collected at registration
  - `created_at` (timestamp)
2. Modified Tables
- `students`, `attendance`: policies changed from "anon, authenticated" to "authenticated" only.
  The app now requires sign-in, so anonymous visitors can no longer read or edit attendance.
  Signed-in staff still share all data (USING (true)), which is intentional: every teacher/admin
  manages the same class roster. Grants on both tables were revoked from `anon`.
3. Security
- RLS enabled on `profiles` with owner-scoped policies (a user can only read/update their own profile).
- Attendance/students policies re-created scoped `TO authenticated`.
- `anon` revoked on all three tables.
4. Notes
- Registration collects full name + date of birth; the profile row is created by the client right
  after a successful sign-up. `id` defaults to `auth.uid()` so the insert satisfies RLS.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  full_name text NOT NULL,
  dob date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
REVOKE ALL ON profiles FROM anon;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Lock students + attendance to signed-in users only (shared staff data).
DROP POLICY IF EXISTS "anon_select_students" ON students;
DROP POLICY IF EXISTS "anon_insert_students" ON students;
DROP POLICY IF EXISTS "anon_update_students" ON students;
DROP POLICY IF EXISTS "anon_delete_students" ON students;

DROP POLICY IF EXISTS "staff_select_students" ON students;
CREATE POLICY "staff_select_students" ON students FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "staff_insert_students" ON students;
CREATE POLICY "staff_insert_students" ON students FOR INSERT
TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "staff_update_students" ON students;
CREATE POLICY "staff_update_students" ON students FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "staff_delete_students" ON students;
CREATE POLICY "staff_delete_students" ON students FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_attendance" ON attendance;
DROP POLICY IF EXISTS "anon_insert_attendance" ON attendance;
DROP POLICY IF EXISTS "anon_update_attendance" ON attendance;
DROP POLICY IF EXISTS "anon_delete_attendance" ON attendance;

DROP POLICY IF EXISTS "staff_select_attendance" ON attendance;
CREATE POLICY "staff_select_attendance" ON attendance FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "staff_insert_attendance" ON attendance;
CREATE POLICY "staff_insert_attendance" ON attendance FOR INSERT
TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "staff_update_attendance" ON attendance;
CREATE POLICY "staff_update_attendance" ON attendance FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "staff_delete_attendance" ON attendance;
CREATE POLICY "staff_delete_attendance" ON attendance FOR DELETE
TO authenticated USING (true);

REVOKE ALL ON students FROM anon;
REVOKE ALL ON attendance FROM anon;
