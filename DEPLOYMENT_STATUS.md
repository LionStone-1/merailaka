# Independent Kaun deployment status

Updated 1 December 2026.

## Source and ownership

- The complete tracked tree was downloaded from [upstream commit 8c9a98eb00abcce8faaf14cbf69e24c6e6e0ceda](https://github.com/kaun-city/kaun/commit/8c9a98eb00abcce8faaf14cbf69e24c6e6e0ceda). GitHub reported a successful test check. The archive contains source history only as a pinned SHA, so this repository starts with an independent snapshot commit.
- [LionStone-1/kaun](https://github.com/LionStone-1/kaun) is private. The MIT license and copyright notice are included. The app identifies itself as an independent deployment.
- The upstream Vercel project link was removed. Upstream operations workflows are archived in `.github/upstream-workflows/`. The test workflow remains active. Treat archived workflows as templates and review all targets before enabling them.
- Next.js serves both the frontend and backend from `apps/web` on Node 24. Both the Bengaluru and India surfaces remain in the tree. Deployed site URLs and Supabase settings come from the deployment environment.

## Verification

| Check | Result |
| --- | --- |
| Project tests on Node 24 | 883 passed, four skipped. Skips require a live database or external workbook. |
| Production build | Passed on Node 24, including Next.js TypeScript checks. |
| Web lint | Passed with 20 warnings and zero errors. |
| Production npm audit | Zero reported advisories. |
| Local HTTP checks | Home, India, Data, How it works, Status, health endpoint and GBA GeoJSON returned 200. |
| Local error and permission checks | Invalid pin POST returned 400. Unauthenticated ingestion returned 401. Ask Kaun and report POSTs returned 503 without the production rate limiter. Ward API returned 500 without a database. |
| Live maps, ward selection, location search and ward files | Map asset verified. Browser interaction and data-backed flows still need an owned database and deployment. |
| Representatives, contractor profiles, work orders, tenders, spending and citizen reports | Code retained. Hosted records, writes, role boundaries, storage, moderation and mobile behavior remain unverified. |
| AI and tools | Existing read tools and rate-limiter integration retained. Requires owned Supabase, Redis credentials and an OpenAI key. Paid tests are pending approval. |

## Database and data

- An owned Supabase project and deployment URL are pending. The Supabase CLI has no login session. Vercel rejected its saved session.
- No migrations or data writes have run. The archive contains a public schema baseline, PostGIS setup, functions, indexes and RLS migrations. Two migrations shared the same CLI version. They now have distinct timestamps, with safe vote functions ordered before the migration that revokes their direct execution. This ordering has yet to run against PostgreSQL.
- The GBA loader validated all 369 bundled ward shapes across five corporations in dry-run mode. A bounded KPPP adapter dry run fetched and deduplicated 2,492 published tenders across 11 agencies, preserving portal provenance. These rows were not imported.
- The archive includes ward and constituency boundaries, crosswalks, budget files, property tax, public goods and selected India reference records. No government records were imported. Review file-level provenance before loading records. Keep the India fixture switch off in production.
- Remaining data includes the historical work order and contractor corpus, representative and local office records, and additional ward and India time series. Use the source and adapter inventories in `docs/DATA_SOURCES.md`, `docs/data-sources.md`, `scripts/adapters/` and the [Kaun data commons](https://data.kaun.city/).
- For production-only historical tables, ask the [upstream maintainers](https://github.com/kaun-city/kaun/issues) for an authorized, privacy-filtered export of public civic tables, with a source manifest and redistribution terms. Exclude user submissions, precise report coordinates, votes, analytics, private tokens and private DB credentials. The exclusion list for the upstream seed is in `docs/local-database.md`. Use original public sources for any tables an export cannot cover.

## Deployment and maintenance

1. Link the owned GitHub repository in Vercel with Next.js, Node 24 and project root `apps/web`. Use the default Vercel domain. Set `NEXT_PUBLIC_SITE_URL` to that origin before the production build.
2. Rehearse migrations on an empty owned Supabase database with PostGIS, including `supabase db push --dry-run`. Verify anonymous and service-role grants, read-only public RPCs, rejection of unauthorized writes and spatial lookup. The report-photo bucket and its moderation permissions need separate verification because the schema baseline only exports `public`.
3. Set owned Supabase URL and anon key using `apps/web/.env.example` as the template. Keep the service role key, Redis REST token, cron secret and OpenAI key in server-side environment settings. Reporting and AI normally require Upstash Redis in production.
4. Load validated boundaries before ward-dependent records. Use adapter dry runs, then check row counts, conflict keys, dates and provenance on the owned database. Repoint archived refresh workflows to the owned services before scheduling them. Keep Telegram disabled until an owned bot is configured.
5. Using the deployed URL, verify desktop and mobile interaction, ward and India dashboards, source-backed answers, public exports, reporting and moderation, authentication, error states and job retries. Schedule alerts only once production permissions and ingestion have been verified.
6. Before subsequent releases, back up the owned database, rehearse migration changes and run `npm test`, web lint and the production build. Check freshness and sample source records after refreshes.

## Estimated operating costs

A low-traffic pilot may fit the Vercel, Supabase and Upstash free tiers if eligible and within quotas. Vercel Pro and Supabase Pro total about US$45 per month before overages. Supabase Free currently limits databases to 500 MB. The full ingestion footprint has yet to be measured. [Vercel pricing](https://vercel.com/pricing) [Supabase pricing](https://supabase.com/pricing) [Upstash pricing](https://upstash.com/pricing/redis)

As an illustration, 1,000 GPT-4.1 mini requests averaging 4,000 input and 500 output tokens would cost about US$2.40 for model tokens. Multi-step calls, web search and report moderation can increase that cost. [GPT-4.1 mini pricing](https://developers.openai.com/api/docs/models/gpt-4.1-mini)
