CREATE TABLE public.site_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  event_name text NOT NULL,
  properties jsonb NOT NULL DEFAULT '{}'::jsonb,
  path text,
  device text,
  referrer text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.site_events TO anon, authenticated;
GRANT ALL ON public.site_events TO service_role;
ALTER TABLE public.site_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log site events" ON public.site_events FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(event_name) <= 64 AND char_length(session_id) <= 64 AND pg_column_size(properties) < 2000);
CREATE INDEX site_events_name_time ON public.site_events (event_name, created_at);