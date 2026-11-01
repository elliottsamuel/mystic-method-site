CREATE TABLE public.pmf_course_preorders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  courses smallint[] NOT NULL CHECK (cardinality(courses) BETWEEN 1 AND 5),
  total integer NOT NULL CHECK (total BETWEEN 0 AND 10000)
);
GRANT INSERT ON public.pmf_course_preorders TO anon, authenticated;
GRANT ALL ON public.pmf_course_preorders TO service_role;
ALTER TABLE public.pmf_course_preorders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a course pre-order" ON public.pmf_course_preorders FOR INSERT TO anon, authenticated WITH CHECK (true);