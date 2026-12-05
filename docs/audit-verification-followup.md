# Audit verification follow-up, 3 December 2026

The initial audit-only branch was prepared from production release `d1fbb0d`.
During verification, concurrent work moved `main` to `a17ee81`, incorporated the
first audit commit, and applied the production confirmation function. Those merge
and migration operations were not performed by this verification task. No report
was submitted, no production report was confirmed, and no production data was
modified by this task. The handoff branch remains intact.

The remaining PR was rebased onto that updated main and adds verification only.
It preserves the integrated tracker, civic reporting, analytics, Delhi features
and presentation materials. No application code differs from the new base.

## Latest production result

`to_regprocedure('public.confirm_pending_ward_report(bigint)') IS NOT NULL`
returned **true** in a read-only production transaction on project
`uhfiiwbjaqgtdbffpkyu`. The earlier result was false; the change occurred during
concurrent work. Catalog checks confirm:

- Function body matches `20261202100000_confirm_pending_ward_report.sql`.
- SQL language, volatile, security invoker, empty search path, argument named
  `p_report_id`, scalar integer return.
- Execute permissions: `anon=false`, `authenticated=false`, `service_role=true`.
- PUBLIC execute permission is absent.

## Validation and remaining staging gate

The disposable PostgreSQL 17 CI rehearsal passed exact migration/body checks,
role ACL checks, real denied calls from anon/authenticated, concurrent increments,
non-pending exclusion, failed-write rollback and successful retry. The five real
route-handler tests with mocked network edges passed.

The original isolated audit branch passed the full Node 24 suite (933 passed,
4 skipped), type checking, lint (0 errors, 19 warnings), the production dependency
audit (0 advisories), and the production build in CI. Its built-app tracker probe
passed. The first merged-context probe caught test assumptions about query-key
order and empty-state copy, not an application failure. The updated probe verifies
retry state/sort values independent of serialization order and accepts the two
legitimate empty-state messages.

No hosted Supabase staging project exists. Disposable PostgreSQL and mocked HTTP
tests do not replace hosted Supabase/PostgREST/schema-cache and actual browser
popup verification. Keep the PR draft until those checks are completed or that
limitation is explicitly accepted. Do not create or confirm production reports
as a substitute. Production migration approval cannot be inferred from this
verification task; any future production mutation requires explicit approval.
