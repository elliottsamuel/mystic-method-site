REVOKE SELECT, UPDATE, DELETE ON public.replay_notes FROM anon, authenticated;
GRANT INSERT ON public.replay_notes TO anon, authenticated;
GRANT ALL ON public.replay_notes TO service_role;