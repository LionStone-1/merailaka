# Audit fixes rollout

- Apply `supabase/migrations/20261202100000_confirm_pending_ward_report.sql` before deploying the web change. Confirm one pending report only in an approved test environment; check that a failed write leaves the popup retryable. The function cannot be called by the anonymous or authenticated Data API roles.
- The public health API and status page still provide aggregate question counts, but no longer return raw prompts.
- Activity tracking uses the existing Upstash Redis credentials. It fails closed on deployed instances without a working limiter. These anonymous events remain approximate; validation and rate limiting do not make them authenticated.
- Contractor seeding is now offline-only: `node scripts/seed-work-orders-full.mjs` uses `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and `SUPABASE_MANAGEMENT_TOKEN` from the operator's environment. Verify the target before running it. It refreshes work orders and profiles without overwriting blacklist flags.
- If the old seeding endpoint was invoked with a cron secret in its URL, rotate that secret and update its consumers together. Do not copy historical URLs into tickets or chat.
- For tracker probes, verify that the response renders tracker data or a legitimate empty state; streamed upstream failures may still return HTTP 200 with “Tracker unavailable.”
