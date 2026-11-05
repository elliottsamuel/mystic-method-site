CREATE TABLE public.daa_workshop_time_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  preferred_time text NOT NULL CHECK (char_length(preferred_time) BETWEEN 1 AND 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.daa_workshop_time_requests TO anon, authenticated;
GRANT ALL ON public.daa_workshop_time_requests TO service_role;
ALTER TABLE public.daa_workshop_time_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can request a workshop time" ON public.daa_workshop_time_requests FOR INSERT TO anon, authenticated WITH CHECK (true);