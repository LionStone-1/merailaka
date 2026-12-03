# Audit fixes

Fix the six findings in a worktree based on committed main. Do not import the dirty checkout's tracker rewrite, touch production, rotate secrets, or add dependencies.

Use the existing health summary (no raw prompts), service-only atomic pending-report confirmation, newest-request-wins ward selection, tracker-only strict reads with a retry state, and a bounded public analytics contract using the existing Redis limiter. Reuse the offline work-order seeder and ensure it does not overwrite reviewed blacklist flags. A broad data-layer rewrite or a replacement analytics platform adds risk without being necessary for the fixes.

Apply the report confirmation migration before deploying the matching web code. Treat past use of the removed secret-in-URL endpoint as a reason for the operator to rotate the cron secret.
