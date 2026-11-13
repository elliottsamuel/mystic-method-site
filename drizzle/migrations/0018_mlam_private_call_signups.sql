CREATE TABLE public.mlam_call_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  form_id text NOT NULL CHECK (form_id IN ('mlam-enroll', 'mlam-after-testimonials')),
  source text NOT NULL DEFAULT 'mlam' CHECK (char_length(source) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(email) BETWEEN 3 AND 255)
);
GRANT ALL ON public.mlam_call_signups TO service_role;
ALTER TABLE public.mlam_call_signups ENABLE ROW LEVEL SECURITY;
CREATE INDEX mlam_call_signups_email_time ON public.mlam_call_signups (email, created_at DESC);
COMMENT ON TABLE public.mlam_call_signups IS 'Private form attribution for Market like a Mystic call requests; server-validated writes only, no visitor read access.';