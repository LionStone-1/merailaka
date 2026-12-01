-- Supabase owns spatial_ref_sys and grants it through supabase_admin.
-- Guard writes at the table so public Data API roles can still read CRS metadata.
CREATE FUNCTION public.guard_spatial_reference_writes() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    RAISE EXCEPTION 'Spatial reference records are read-only' USING ERRCODE = '42501';
  END IF;
  RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guard_spatial_reference_writes() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER guard_spatial_reference_writes
BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON public.spatial_ref_sys
FOR EACH STATEMENT EXECUTE FUNCTION public.guard_spatial_reference_writes();
