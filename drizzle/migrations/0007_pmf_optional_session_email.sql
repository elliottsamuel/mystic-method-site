ALTER TABLE public.pmf_session_time_requests ALTER COLUMN email DROP NOT NULL;
CREATE OR REPLACE FUNCTION public.capture_pmf_session_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email IS NOT NULL AND btrim(NEW.email) <> '' THEN
    INSERT INTO public.waitlist_signups (email, interest) VALUES (lower(NEW.email), 'general') ON CONFLICT (email, interest) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;