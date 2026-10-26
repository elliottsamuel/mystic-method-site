CREATE TABLE public.experience_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note text NOT NULL,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.experience_notes TO anon, authenticated;
GRANT ALL ON public.experience_notes TO service_role;
ALTER TABLE public.experience_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a note" ON public.experience_notes FOR INSERT TO anon, authenticated
WITH CHECK (char_length(note) BETWEEN 1 AND 4000 AND (session_id IS NULL OR char_length(session_id) <= 64));