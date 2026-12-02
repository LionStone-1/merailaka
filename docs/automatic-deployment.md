# Automatic production deployment

Production: https://merailaka.vercel.app
Repository: https://github.com/LionStone-1/merailaka

Push application changes to `main`. The Tests workflow runs unit tests, lint, type checks, the web production build, and the dependency audit. After a successful main-branch push run, Deploy production builds and deploys the same commit to the existing Vercel project.

The deployment workflow uses GitHub Actions rather than Vercel’s native GitHub App connection. That connection remains unlinked. The Vercel project root is `apps/web`; the workflow runs from the repository root and obtains the project configuration with `vercel pull`.

`VERCEL_TOKEN` is held only in GitHub Actions secrets. Application environment variables remain in Vercel production settings. If the token expires or is revoked, replace that secret from the owning Vercel account. Never commit tokens or environment exports.

Production runs are serialized. An older tested commit is skipped when main has already advanced. Manual dispatch from main is available for recovery; run Tests first when using it.

Workflow: `.github/workflows/deploy-production.yml`.
