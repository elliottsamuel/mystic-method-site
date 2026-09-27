CREATE TABLE public.show_contestant_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 320),
  challenge text NOT NULL CHECK (char_length(challenge) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.show_contestant_applications TO anon, authenticated;
GRANT ALL ON public.show_contestant_applications TO service_role;

ALTER TABLE public.show_contestant_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can apply to the show"
ON public.show_contestant_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (true);