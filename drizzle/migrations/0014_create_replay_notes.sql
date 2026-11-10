CREATE TABLE public.replay_notes (
 id uuid PRIMARY KEY,
 replay_id text NOT NULL,
 session_id uuid NOT NULL,
 note text NOT NULL CHECK (char_length(note) BETWEEN 1 AND 4000),
 email text,
 share_with_mystic boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT replay_notes_replay CHECK (replay_id = 'clarify-2026-11-09'),
 CONSTRAINT replay_notes_email CHECK (email IS NULL OR char_length(email) <= 255),
 CONSTRAINT replay_notes_sharing CHECK (NOT share_with_mystic OR email IS NOT NULL)
);
GRANT INSERT ON public.replay_notes TO anon, authenticated;
GRANT ALL ON public.replay_notes TO service_role;
ALTER TABLE public.replay_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can capture private replay notes" ON public.replay_notes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX replay_notes_session_created ON public.replay_notes (session_id, created_at);
CREATE FUNCTION public.limit_replay_notes() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(NEW.session_id::text));
 IF EXISTS (SELECT 1 FROM public.replay_notes WHERE session_id = NEW.session_id AND created_at > now() - interval '5 seconds') OR (SELECT count(*) FROM public.replay_notes WHERE session_id = NEW.session_id AND created_at > now() - interval '1 hour') >= 60 THEN
 RAISE EXCEPTION 'Please wait before saving another note';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER replay_notes_limit BEFORE INSERT ON public.replay_notes FOR EACH ROW EXECUTE FUNCTION public.limit_replay_notes();