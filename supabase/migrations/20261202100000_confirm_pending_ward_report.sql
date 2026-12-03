BEGIN;

CREATE FUNCTION public.confirm_pending_ward_report(p_report_id bigint)
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
  UPDATE public.ward_reports AS report
  SET upvotes = report.upvotes + 1
  WHERE report.id = p_report_id AND report.status = 'pending'
  RETURNING report.upvotes;
$$;

REVOKE EXECUTE ON FUNCTION public.confirm_pending_ward_report(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_pending_ward_report(bigint) TO service_role;

COMMIT;
