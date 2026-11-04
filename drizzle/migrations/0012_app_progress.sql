CREATE TABLE public.app_progress (
  user_id uuid PRIMARY KEY,
  journeys jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.app_progress TO authenticated;
GRANT ALL ON public.app_progress TO service_role;
ALTER TABLE public.app_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress read" ON public.app_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own progress insert" ON public.app_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own progress update" ON public.app_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);