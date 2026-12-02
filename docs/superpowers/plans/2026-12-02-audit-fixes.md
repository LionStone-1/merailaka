# Audit Fixes Implementation Plan

> For agentic workers: execute test-first in the isolated audit-fixes worktree.

**Goal:** Repair the six audit findings without changing the original checkout or production.

**Architecture:** Small changes along existing API, map, tracker, and operations boundaries. Use a service-only atomic database update for confirmation.

**Tech stack:** Node 24, Next.js, Supabase, existing Upstash limiter.

**Spec:** `docs/superpowers/specs/2026-12-02-audit-fixes-design.md`

1. **Questions:** Test that the health and status responses expose no raw questions and retain counts; remove the detail query, payload field, and UI tab.
2. **Confirmation:** Test that 429, 503, or an invalid success payload cannot confirm locally; require a valid acknowledged count and use a service-only pending-report RPC that returns the incremented count atomically.
3. **Map:** Test a newer selection winning over a slower older one. Distinguish loading from not found and invalidate pending selection on close.
4. **Tracker:** Make tracker reads strict without changing other callers. Test a successful empty response vs. a mock-upstream outage in the built app; the outage shows “Tracker unavailable” and a retry that preserves filters.
5. **Analytics:** Test accepted events, rejected field shapes, and bounded bodies. Enforce a separate IP budget with the existing fail-closed limiter.
6. **Seeder:** Test route absence and flag preservation. Keep the existing offline seeder and document its use and secret rotation.
7. Run the regression tests, full suite, typecheck, lint, build, and isolated tracker smoke test. Review diffs for anonymous RPC execution, fabricated UI successes, stale map work, and unintended ingestion changes.
