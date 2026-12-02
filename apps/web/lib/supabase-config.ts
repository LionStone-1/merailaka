export const DEFAULT_SUPABASE_URL = "http://127.0.0.1:54321"

/**
 * Where the browser reaches Supabase: same-origin on merailaka.vercel.app, which
 * next.config.ts rewrites to the project. Some Indian networks cannot connect
 * to *.supabase.co at all (see PR #123), so no visitor's browser should depend
 * on it. It sits under /api/ because host routing never touches /api/* on any
 * host (lib/host-routing.ts). Server code keeps calling Supabase directly.
 */
export const DB_PROXY_PATH = "/api/db"

/**
 * Values pasted into a dashboard can carry a trailing newline. In production
 * NEXT_PUBLIC_SUPABASE_URL did: browsers strip it from fetch URLs, but it would
 * end up in a rewrite destination or a stored photo URL.
 */
function clean(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

export function publicSupabaseConfig() {
  return {
    url: clean(process.env.NEXT_PUBLIC_SUPABASE_URL, DEFAULT_SUPABASE_URL).replace(/\/+$/, ""),
    anonKey: clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, ""),
  }
}

/**
 * A public Supabase Storage URL (report photos) rewritten to the same-origin
 * proxy. Anything else passes through unchanged.
 */
export function proxiedStorageUrl(url: string, supabaseUrl = publicSupabaseConfig().url): string {
  const prefix = `${supabaseUrl}/storage/v1/object/public/`
  return url.startsWith(prefix) ? `${DB_PROXY_PATH}/storage/v1/object/public/${url.slice(prefix.length)}` : url
}
