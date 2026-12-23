ALTER TABLE public.jobs
  ADD COLUMN external_job_id TEXT,
  ADD CONSTRAINT jobs_external_job_id_format
    CHECK (
      external_job_id IS NULL
      OR (
        external_job_id = btrim(external_job_id)
        AND char_length(external_job_id) BETWEEN 1 AND 120
      )
    );