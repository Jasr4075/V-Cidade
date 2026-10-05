-- Fix: photo uploads always failed, always with a misleading message.
--
-- uploadPhoto() (src/services/storage/storage.ts) uploads the file to Storage and
-- then registers it:
--
--   .from('photos').insert({ ..., moderation_status: 'PENDING' }).select().single()
--
-- `.select()` makes PostgREST emit `INSERT ... RETURNING *`, and RETURNING is
-- filtered by the SELECT policies on `photos`. The only SELECT policy was
--
--   USING (moderation_status = 'APPROVED')
--
-- so the freshly inserted PENDING row was filtered out of RETURNING and
-- Postgres failed the entire statement with:
--
--   new row violates row-level security policy for table "photos"
--
-- The report itself had already been created by then, which is exactly the
-- symptom the app reported: the record was saved, but every single photo
-- "failed to upload". The file was in fact sitting in the bucket the whole time
-- (Storage applies storage.objects RLS, which is unrelated to this), so each
-- attempt also left an orphaned object behind.
--
-- Fix: let the author read their own photo rows. RETURNING then returns the new
-- PENDING row, and no other reader gains access to anyone else's PENDING photos.
-- public.current_anonymous_id() reads the `x-anonymous-id` header the app
-- already sends on every request (see 20240101000200).
--
-- Deliberately NOT a fix by relaxing the INSERT policy: that policy was always
-- correct (`WITH CHECK (true)`), the conflict was with the SELECT side of
-- RETURNING.

DROP POLICY IF EXISTS "Authors can read their own photo records" ON photos;

CREATE POLICY "Authors can read their own photo records" ON photos
    FOR SELECT TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1 FROM reports r
            WHERE r.id = photos.report_id
              AND r.anonymous_id = public.current_anonymous_id()
        )
    );