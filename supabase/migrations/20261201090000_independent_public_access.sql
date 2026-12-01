-- Allow public spatial reads while protecting the PostGIS reference data.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.spatial_ref_sys
  FROM PUBLIC, anon, authenticated;

-- Report submission runs through the server route and its Redis limiter.
DROP POLICY IF EXISTS anon_insert_reports ON public.ward_reports;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.ward_reports FROM PUBLIC, anon, authenticated;

-- Repair polygon topology while retaining the published coordinates and ward keys.
UPDATE public.gba_wards
SET geom = ST_Multi(ST_CollectionExtract(ST_MakeValid(geom), 3))
WHERE NOT ST_IsValid(geom);

UPDATE public.wards
SET geom = ST_Multi(ST_CollectionExtract(ST_MakeValid(geom), 3))
WHERE NOT ST_IsValid(geom);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.gba_wards WHERE ST_IsEmpty(geom) OR NOT ST_IsValid(geom))
    OR EXISTS (SELECT 1 FROM public.wards WHERE geom IS NOT NULL AND (ST_IsEmpty(geom) OR NOT ST_IsValid(geom))) THEN
    RAISE EXCEPTION 'Invalid or empty ward geometries after polygon repair';
  END IF;
END $$;
