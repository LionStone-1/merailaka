-- Pending photos are accessible only to the server. Approved photos have public URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('report-photos-pending', 'report-photos-pending', false, 2500000, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('report-photos', 'report-photos', true, 2500000, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
