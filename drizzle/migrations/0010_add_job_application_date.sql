ALTER TABLE public.jobs ADD COLUMN applied_on DATE;

CREATE INDEX jobs_user_applied_on_idx ON public.jobs (user_id, applied_on DESC);