ALTER TABLE public.replay_notes ADD COLUMN video_seconds integer DEFAULT 0 NOT NULL, ADD COLUMN share_with_students boolean DEFAULT false NOT NULL, ADD COLUMN hidden boolean DEFAULT false NOT NULL;
ALTER TABLE public.replay_notes ADD CONSTRAINT replay_notes_video_seconds CHECK (video_seconds >= 0 AND video_seconds <= 3821);
COMMENT ON COLUMN public.replay_notes.share_with_students IS 'Explicit opt-in to public student notes; email and session remain private.';
CREATE INDEX replay_notes_shared_created ON public.replay_notes (created_at DESC) WHERE share_with_students AND NOT hidden;
CREATE FUNCTION public.replay_student_notes() RETURNS TABLE (id uuid, note text, video_seconds integer, created_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT n.id, n.note, n.video_seconds, n.created_at FROM public.replay_notes n WHERE n.replay_id = 'clarify-2026-11-09' AND n.share_with_students = true AND n.hidden = false ORDER BY n.created_at DESC LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.replay_student_notes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.replay_student_notes() TO anon, authenticated, service_role;
CREATE FUNCTION public.protect_replay_note_visibility() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$ BEGIN NEW.hidden := false; RETURN NEW; END; $$;
CREATE TRIGGER protect_replay_note_visibility BEFORE INSERT ON public.replay_notes FOR EACH ROW EXECUTE FUNCTION public.protect_replay_note_visibility();