CREATE TABLE public.call_prep_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT,
  name TEXT,
  area TEXT,
  kind TEXT,
  details TEXT,
  extra JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.call_prep_shares TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.call_prep_shares TO authenticated;
GRANT ALL ON public.call_prep_shares TO service_role;
ALTER TABLE public.call_prep_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can share call prep" ON public.call_prep_shares FOR INSERT TO anon, authenticated WITH CHECK (true);