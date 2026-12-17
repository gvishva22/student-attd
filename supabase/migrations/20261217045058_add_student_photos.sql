/*
# Add student photos

1. Modified Tables
- `students`: new nullable column `photo_url` (text) holding the public URL of the student's photo
  in Supabase Storage. Nullable so existing students without photos keep working (initials shown instead).
2. Storage
- Creates a public storage bucket `student-photos` (idempotent).
- Policies on storage.objects: signed-in users (authenticated) can upload, replace, and remove files
  in that bucket; anyone can view files in it (photos are shown to signed-in staff; bucket is public-read
  because the app displays URLs directly).
3. Security
- Students table grants unchanged (UPDATE already granted to authenticated in the earlier migration).
4. Notes
- Photo files are named by student id, so replacing a photo overwrites the same object.
*/

ALTER TABLE students ADD COLUMN IF NOT EXISTS photo_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('student-photos', 'student-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_read_student_photos" ON storage.objects;
CREATE POLICY "public_read_student_photos" ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'student-photos');

DROP POLICY IF EXISTS "auth_upload_student_photos" ON storage.objects;
CREATE POLICY "auth_upload_student_photos" ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'student-photos');

DROP POLICY IF EXISTS "auth_replace_student_photos" ON storage.objects;
CREATE POLICY "auth_replace_student_photos" ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'student-photos')
WITH CHECK (bucket_id = 'student-photos');

DROP POLICY IF EXISTS "auth_remove_student_photos" ON storage.objects;
CREATE POLICY "auth_remove_student_photos" ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'student-photos');
