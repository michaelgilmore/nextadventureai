ALTER TABLE public.jobs
  ADD COLUMN status_changed_on DATE;

CREATE OR REPLACE FUNCTION public.track_job_status_dates()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.status_changed_on = CURRENT_DATE;
    IF NEW.status = 'applied' THEN
      NEW.applied_on = CURRENT_DATE;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER jobs_track_status_dates
BEFORE UPDATE OF status ON public.jobs
FOR EACH ROW
EXECUTE FUNCTION public.track_job_status_dates();