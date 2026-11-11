ALTER TABLE public.replay_notes DROP CONSTRAINT replay_notes_replay;
ALTER TABLE public.replay_notes ADD CONSTRAINT replay_notes_replay CHECK (replay_id IN ('clarify-2026-11-09', 'visualize-2026-11-10'));
ALTER TABLE public.replay_notes ADD CONSTRAINT replay_notes_recording_duration CHECK (replay_id <> 'visualize-2026-11-10' OR video_seconds <= 3366);
CREATE FUNCTION public.replay_student_notes(p_replay_id text) RETURNS TABLE (id uuid, note text, video_seconds integer, created_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT n.id, n.note, n.video_seconds, n.created_at FROM public.replay_notes n WHERE n.replay_id = p_replay_id AND p_replay_id IN ('clarify-2026-11-09', 'visualize-2026-11-10') AND n.share_with_students = true AND n.hidden = false ORDER BY n.created_at DESC LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.replay_student_notes(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.replay_student_notes(text) TO anon, authenticated, service_role;