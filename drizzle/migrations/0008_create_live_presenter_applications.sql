CREATE TABLE public.live_presenter_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  call_date date NOT NULL DEFAULT '2026-11-02',
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) <= 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 1 AND 5000)
);
GRANT INSERT ON public.live_presenter_applications TO anon, authenticated;
GRANT ALL ON public.live_presenter_applications TO service_role;
ALTER TABLE public.live_presenter_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can submit private presenter applications" ON public.live_presenter_applications FOR INSERT TO anon, authenticated WITH CHECK (call_date = DATE '2026-11-02');
COMMENT ON TABLE public.live_presenter_applications IS 'Private showcase presenter applications. No public SELECT, UPDATE or DELETE; application is separate from call signup.';