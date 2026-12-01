import type { SupabaseClient } from "@supabase/supabase-js"

export const PENDING_REPORT_PHOTOS = "report-photos-pending"
const APPROVED_REPORT_PHOTOS = "report-photos"

export function pendingPhotoPath(value: string | null): string | undefined {
  return value && /^pending\/[a-f0-9-]{36}\.(?:jpg|png|webp)$/.test(value) ? value : undefined
}

export async function reportPhotoForReview(client: SupabaseClient, value: string | null) {
  const path = pendingPhotoPath(value)
  if (!path) return value
  const { data } = await client.storage.from(PENDING_REPORT_PHOTOS).createSignedUrl(path, 300)
  return data?.signedUrl ?? null
}

export async function publishReportPhoto(client: SupabaseClient, value: string | null) {
  const path = pendingPhotoPath(value)
  if (!path) return value
  const destination = path.replace("pending/", "approved/")
  const { error } = await client.storage.from(PENDING_REPORT_PHOTOS)
    .copy(path, destination, { destinationBucket: APPROVED_REPORT_PHOTOS })
  if (error && error.statusCode !== "409") throw error
  return client.storage.from(APPROVED_REPORT_PHOTOS).getPublicUrl(destination).data.publicUrl
}
