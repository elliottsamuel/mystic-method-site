REVOKE SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.live_presenter_applications FROM anon, authenticated;
GRANT INSERT ON public.live_presenter_applications TO anon, authenticated;