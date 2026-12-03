# Audit-only verification

Base: production release `d1fbb0d` on `main`. Source reviewed:
`knowprasad/bengaluru-my-area`, with the original audit patch from `f6c9eba`.
The full handoff branch is not merged and must not be deleted yet.

## Production database check

On 3 December 2026, the following query was executed against project
`uhfiiwbjaqgtdbffpkyu` using `supabase db query --remote=uhfiiwbjaqgtdbffpkyu --read-only`:

```sql
SELECT to_regprocedure('public.confirm_pending_ward_report(bigint)')
       IS NOT NULL AS function_exists;
```

Result: **false**. Function definition and function execution grants therefore
cannot be verified in production yet. No migration was applied, no test report
was submitted, and no production records were modified. Schema metadata confirms
that `ward_reports.upvotes` is a non-null integer with default zero.

## Scope

- Remove raw questions from the public health API and status page, retaining counts.
- Confirm pending reports atomically through a service-only SQL function. Failures
  cannot mark a confirmation as saved in the client, and the action remains retryable.
- Discard obsolete map selections and invalidate them when the ward card closes.
  Preserve the production My area/location cancellation behavior.
- Use strict reads only for the tracker, with an unavailable state and a retry link
  that preserves filters. Keep the existing tracker layout and ranking behavior.
- Validate and bound anonymous activity events; use the existing Redis configuration
  and fail closed on deployments without a working limiter.
- Remove the online contractor seeder; retain the offline script without overwriting
  reviewed blacklist flags.

Excluded: the hosted civic pilot preview, reporting-recipient dialog, report-sharing
changes, citation additions, and the tracker search/pagination redesign.

## Rehearsal and release gates

No hosted staging project exists and no preview branches are available. The audit
rehearsal workflow uses an isolated PostgreSQL 17 service with synthetic records
and no production credentials. Its verification script refuses any host other than
loopback and any database other than `audit_confirmation`, and requires an empty
public schema. It applies the exact migration and checks definition, invoker mode,
Data API role permissions, concurrent increments, missing/non-pending records,
failed-write rollback and retry. Separate route tests exercise the actual handler
with mocked network edges, including 429/503 failures and successful retry.

These isolated checks do not constitute a full hosted Supabase staging rehearsal
of PostgREST/schema-cache behavior or a real browser report popup. Keep this PR
draft until those staging checks are completed or the operator explicitly accepts
that limitation. Do not use production reports as a substitute.

Before merge, obtain explicit approval to apply
`supabase/migrations/20261202100000_confirm_pending_ward_report.sql` to production.
After approval and application, re-run the existence query, compare
`pg_get_functiondef`, and check `has_function_privilege` for `anon`, `authenticated`,
and `service_role`: expected values are false, false, true. Do not invoke the
function against a production report for verification. Only then consider merge:
`main` deploys automatically.
