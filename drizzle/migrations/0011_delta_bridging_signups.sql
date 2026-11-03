CREATE TABLE public.delta_bridging_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  first_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT delta_email_len CHECK (char_length(email) BETWEEN 3 AND 255),
  CONSTRAINT delta_name_len CHECK (first_name IS NULL OR char_length(first_name) <= 80)
);
CREATE UNIQUE INDEX delta_bridging_signups_email_unique ON public.delta_bridging_signups (lower(email));
GRANT INSERT ON public.delta_bridging_signups TO anon, authenticated;
GRANT ALL ON public.delta_bridging_signups TO service_role;
ALTER TABLE public.delta_bridging_signups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can sign up for Delta Bridging" ON public.delta_bridging_signups FOR INSERT TO anon, authenticated WITH CHECK (true);