CREATE TABLE public.job_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  role_label TEXT NOT NULL CHECK (char_length(btrim(role_label)) BETWEEN 1 AND 80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX job_contacts_job_id_created_at_idx
  ON public.job_contacts (job_id, created_at);
CREATE INDEX job_contacts_user_id_idx
  ON public.job_contacts (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_contacts TO authenticated;
GRANT ALL ON public.job_contacts TO service_role;

ALTER TABLE public.job_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own job contacts"
  ON public.job_contacts
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = job_contacts.job_id
        AND jobs.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = job_contacts.job_id
        AND jobs.user_id = (select auth.uid())
    )
  );

CREATE TRIGGER job_contacts_updated_at
  BEFORE UPDATE ON public.job_contacts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();