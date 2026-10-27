CREATE TABLE public.membership_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL DEFAULT 'vote' CHECK (kind IN ('vote','comment')),
  program_id text NOT NULL CHECK (program_id IN ('midlife','internet-business','childhood-trauma','energy-architecture','follow-your-bliss')),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  note text CHECK (note IS NULL OR char_length(note) <= 2000),
  note_public boolean NOT NULL DEFAULT true,
  anonymous boolean NOT NULL DEFAULT true,
  display_name text CHECK (display_name IS NULL OR char_length(display_name) <= 60),
  avatar text CHECK (avatar IS NULL OR char_length(avatar) <= 30),
  session_id text,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.membership_votes TO anon, authenticated;
GRANT ALL ON public.membership_votes TO service_role;
ALTER TABLE public.membership_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a vote or note" ON public.membership_votes FOR INSERT TO anon, authenticated WITH CHECK (hidden = false);

CREATE TABLE public.elite_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  name text CHECK (name IS NULL OR char_length(name) <= 100),
  intention text CHECK (intention IS NULL OR char_length(intention) <= 4000),
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.elite_applications TO anon, authenticated;
GRANT ALL ON public.elite_applications TO service_role;
ALTER TABLE public.elite_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can apply" ON public.elite_applications FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.membership_board()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'counts', COALESCE((SELECT jsonb_object_agg(program_id, n) FROM (SELECT program_id, count(*) n FROM membership_votes WHERE kind = 'vote' GROUP BY program_id) c), '{}'::jsonb),
    'notes', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'program_id', program_id, 'note', note, 'name', CASE WHEN anonymous THEN NULL ELSE display_name END, 'avatar', avatar, 'created_at', created_at) ORDER BY created_at DESC)
      FROM membership_votes WHERE note_public AND NOT hidden AND note IS NOT NULL AND btrim(note) <> ''), '[]'::jsonb)
  )
$$;
GRANT EXECUTE ON FUNCTION public.membership_board() TO anon, authenticated;