CREATE TABLE public.pmf_session_time_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL CHECK (length(email) <= 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 preferred_time time NOT NULL,
 time_zone text NOT NULL CHECK (length(time_zone) BETWEEN 1 AND 100),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.pmf_session_time_requests TO anon, authenticated;
GRANT ALL ON public.pmf_session_time_requests TO service_role;
ALTER TABLE public.pmf_session_time_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can request a session time" ON public.pmf_session_time_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE FUNCTION public.capture_pmf_session_email() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.waitlist_signups (email, interest) VALUES (lower(NEW.email), 'general') ON CONFLICT (email, interest) DO NOTHING;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.capture_pmf_session_email() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER capture_pmf_session_email AFTER INSERT ON public.pmf_session_time_requests FOR EACH ROW EXECUTE FUNCTION public.capture_pmf_session_email();