DROP POLICY IF EXISTS "Visitors can request a session time" ON public.pmf_session_time_requests;
CREATE POLICY "Visitors can request a session time" ON public.pmf_session_time_requests FOR INSERT TO anon, authenticated
WITH CHECK ((email IS NULL OR (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1)) AND char_length(time_zone) BETWEEN 1 AND 64);

DROP POLICY IF EXISTS "Anyone can apply" ON public.elite_applications;
CREATE POLICY "Anyone can apply" ON public.elite_applications FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND (name IS NULL OR char_length(name) <= 200) AND (intention IS NULL OR char_length(intention) <= 5000) AND (session_id IS NULL OR char_length(session_id) <= 64));

DROP POLICY IF EXISTS "Anyone can apply to the show" ON public.show_contestant_applications;
CREATE POLICY "Anyone can apply to the show" ON public.show_contestant_applications FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND char_length(name) BETWEEN 1 AND 200 AND char_length(challenge) BETWEEN 1 AND 5000);

DROP POLICY IF EXISTS "Anyone can request a workshop time" ON public.daa_workshop_time_requests;
CREATE POLICY "Anyone can request a workshop time" ON public.daa_workshop_time_requests FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND char_length(preferred_time) BETWEEN 1 AND 200);

DROP POLICY IF EXISTS "Anyone can share call prep" ON public.call_prep_shares;
CREATE POLICY "Anyone can share call prep" ON public.call_prep_shares FOR INSERT TO anon, authenticated
WITH CHECK ((session_id IS NULL OR char_length(session_id) <= 64) AND (name IS NULL OR char_length(name) <= 200) AND (area IS NULL OR char_length(area) <= 200) AND (kind IS NULL OR char_length(kind) <= 200) AND (details IS NULL OR char_length(details) <= 10000) AND (extra IS NULL OR pg_column_size(extra) < 20000));

DROP POLICY IF EXISTS "Visitors can sign up for Delta Bridging" ON public.delta_bridging_signups;
CREATE POLICY "Visitors can sign up for Delta Bridging" ON public.delta_bridging_signups FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND (first_name IS NULL OR char_length(first_name) <= 100));

DROP POLICY IF EXISTS "Visitors can capture private replay notes" ON public.replay_notes;
CREATE POLICY "Visitors can capture private replay notes" ON public.replay_notes FOR INSERT TO anon, authenticated
WITH CHECK (hidden = false AND char_length(replay_id) BETWEEN 1 AND 64 AND char_length(note) BETWEEN 1 AND 4000 AND video_seconds >= 0 AND (email IS NULL OR (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1)));

DROP POLICY IF EXISTS "Anyone can submit a course pre-order" ON public.pmf_course_preorders;
CREATE POLICY "Anyone can submit a course pre-order" ON public.pmf_course_preorders FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND cardinality(courses) BETWEEN 1 AND 20 AND total >= 0 AND total <= 100000);

DROP POLICY IF EXISTS "Anyone can join the waitlist" ON public.waitlist_signups;
CREATE POLICY "Anyone can join the waitlist" ON public.waitlist_signups FOR INSERT TO anon, authenticated
WITH CHECK (char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1 AND char_length(interest) BETWEEN 1 AND 64);