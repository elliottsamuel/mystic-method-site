ALTER TABLE public.tasks ADD COLUMN point_a text NOT NULL DEFAULT '', ADD COLUMN due_date date, ADD COLUMN barriers text NOT NULL DEFAULT '', ADD COLUMN path_steps text[] NOT NULL DEFAULT ARRAY['','','','','']::text[];
ALTER TABLE public.tasks ADD CONSTRAINT tasks_five_path_steps CHECK (cardinality(path_steps) = 5);
