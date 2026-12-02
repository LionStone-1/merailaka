# Independent Mera Ilaaka deployment status

Updated 1 December 2026.

## Ownership and release

| Resource | Location |
| --- | --- |
| Public application | [merailaka.vercel.app](https://merailaka.vercel.app) |
| Private source repository | [LionStone-1/merailaka](https://github.com/LionStone-1/merailaka) |
| Vercel project | [cotra-ders-projects/kaun](https://vercel.com/cotra-ders-projects/kaun) |
| Supabase Free, Mumbai | [uhfiiwbjaqgtdbffpkyu](https://supabase.com/dashboard/project/uhfiiwbjaqgtdbffpkyu) |
| Upstream source | [8c9a98eb00abcce8faaf14cbf69e24c6e6e0ceda](https://github.com/kaun-city/kaun/commit/8c9a98eb00abcce8faaf14cbf69e24c6e6e0ceda) |

The complete tracked source was imported from the pinned archive. Upstream CI passed at that commit. The archive preserves the tree and MIT attribution. Its Git commit history starts at the import. The app identifies itself as an independent deployment. The upstream Vercel project link was removed and original operational workflows are archived in `.github/upstream-workflows/`. The active workflows are the tests and a manually dispatched KPPP refresh.

The production deployment uses Next.js on Node 24, project root `apps/web`, the default Vercel domain and owned environment settings. The authenticated CLI deployment works. Vercel’s private GitHub connection still rejected the repository after an access grant, and its build blocked the Git author identity, so releases have been staged and promoted from a clean source export via the authenticated Vercel CLI.

## Database and imported records

All 21 migrations applied, including the schema baseline, PostGIS 3.3.7, functions, indexes, RLS, distinct timestamps for the upstream November migrations, the report write restrictions and two photo buckets. PostGIS validation found zero invalid imported ward shapes after topology repair. The report submission server is the write path. An additional database trigger protects the Supabase-owned spatial reference table, whose catalog grants could not be revoked by the project role.

| Dataset | Verified records |
| --- | --- |
| Current OpenCity/GBA ward boundaries | 369 across five corporations |
| Historical Bengaluru ward boundaries | 243 |
| National parliamentary constituency boundaries | 543 from the DataMeet and shijithpk sources in the upstream crosswalk |
| Parliament roster | 789 current and historical member rows from Sansad, with 536 seats linked to a sitting MP at import |
| Karnataka public procurement | 2,492 unique published tenders from 11 agencies at initial load |
| Historical tender awards, Vonter ODbL 1.0 | 131,551 tenders (2009–2026), 49,923 supplier award rows |
| Bengaluru MLA records | 26 source-linked Election Commission affidavit records via MyNeta |
| Municipal budget | 1,379 coded BBMP budget estimate lines for 2019–20 and 2020–21 |
| Source-cited Bengaluru civic project records | 6 seeded by the upstream migrations |

The national loader left four roster rows without a verified constituency match. It reported that the PRS supplemental CSV lacked an expected column. Budget estimates are historical and do not represent actual disbursements. The KPPP import is a bounded snapshot of published notices with portal attribution. Historical award, contractor and work-order coverage is incomplete.

OpenCity’s work-order download returned HTTP 403. IFMS established a session and then returned HTTP 500 for its public ward list. For production-only historical records, obtain a privacy-filtered export or source manifest from the [Mera Ilaaka maintainers](https://github.com/LionStone-1/merailaka/issues). Request public work orders, derived contractor profiles, ward statistics, representative performance and office records with dataset redistribution terms and source URLs. Exclude citizen submissions, precise private report coordinates, votes, analytics and internal credentials. The [upstream data commons](https://github.com/LionStone-1/merailaka/blob/main/wiki/docs/index.md) and `docs/data-sources.md` describe the original sources.

## Verification

| Check | Result |
| --- | --- |
| Application | Public homepage and ward API return 200. The map rendered at 1280 px and 390 px without horizontal overflow. The local browser searched for Jayanagar East and selected corporation 4, ward 11. |
| Civic APIs | Ward, spending and contractor APIs returned 200 on the database-backed deployment. Contractor coverage still depends on historical source ingestion. |
| Spatial lookup | A deployed pin resolved to Tilak Nagara and its overlapping legacy ward, Byrasandra. |
| Reporting and permissions | Redis is connected. Invalid submissions return 400 and unauthenticated admin requests return 401. Pending photos have a private bucket and approved photos have a public bucket. Three isolated route tests passed for successful submission, malformed identity rejection and migration compatibility. Invalid deployed submissions return 400. A production synthetic write was declined by automatic approval review, leaving actual production photo moderation unverified. |
| AI | Ask Mera Ilaaka uses the owned free Groq account and read-only civic tools. The deployed assistant returned Jayanagar East, ward 11, South. This matched the spatial database record. Other OpenAI-dependent automation and live research have no paid key. |
| Local checks | 884 Node tests passed and four were skipped. Type checking and the Vercel production build passed. Web lint reported no errors. The production dependency audit reported zero advisories. The release GitHub Actions CI passed. |

## Maintenance

1. Keep secrets in Vercel and GitHub encrypted settings. `apps/web/.env.example` lists the application settings. Groq uses `GROQ_API_KEY`. The free Vercel Marketplace Upstash resource provides `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Rotate credentials in the owning dashboards when needed.
2. Rehearse new migrations against a disposable database, review `supabase db push --remote --dry-run` for the owned project, then apply and verify. The documented `db:sync` path requires an authorized privacy-filtered source and local Docker.
3. KPPP imported successfully from the local terminal. The GitHub-hosted test runner failed to reach the portal and wrote zero rows, so scheduled dispatch is paused. Run the adapter from an authorized reachable environment, then reconcile distinct tender counts and source dates before enabling a schedule. Use the original India and Bengaluru adapters, preserving source provenance, conflict keys and review queues.
4. Run `npm test`, web lint and type checks before a release. While Git integration is unresolved, stage from a clean tracked-source export without a Git directory, using the local Vercel project link. Deploy with `vercel deploy --prod --skip-domain`. Verify the deployment, then promote with `vercel promote`. Restore automatic Git deployment after Vercel can see the private repository and authorize its committer.
5. Review private pending reports through the authenticated moderation endpoints. Confirm the report and photo path with an authorized genuine submission before announcing that flow as verified.

## Estimated costs

The current deployment uses Vercel Hobby, Supabase Free, Upstash Free and a Groq free-tier key. Estimated baseline is US$0/month within applicable quotas. Vercel Pro and Supabase Pro together would start at about US$45/month before overages. No paid plan was enabled during setup. [Vercel pricing](https://vercel.com/pricing) [Supabase pricing](https://supabase.com/pricing) [Upstash pricing](https://upstash.com/pricing/redis) [Groq limits](https://console.groq.com/docs/rate-limits)

## Merailaka branding

The independently operated application is named Merailaka. Visible app labels and metadata use this name, with the upstream source attribution and MIT license retained. RTI drafting uses the configured Groq provider. Existing Vercel and GitHub resource addresses remain the maintenance destinations listed above.

The historical awards snapshot imported atomically and its committed counts were independently verified. Its weekly refresh uses the original adapter, a verified TLS connection, a PostgreSQL advisory lock, snapshot freshness and size checks, and encrypted repository credentials. Award records retain the upstream ODbL attribution. Historical BBMP work-order and derived contractor-profile data still require an available authorized source.

## National profile data import

Imported the upstream platform's publicly readable national civic records through its anonymous public API on 1 December 2026. The import includes 804 parliamentary roster rows, 543 reviewed affidavits, 4,878 activity rows, 553 MPLADS rows, 5,599 central projects and 49,067 monthly project snapshots. Original source URLs and source dates are retained. Database MP IDs are remapped by the upstream natural identity of Sansad member number, house and term, with the import committed atomically. Generated project cost differences are recomputed by PostgreSQL. These datasets have their original reporting dates and should not be read as real-time government updates.

## Hisab branding

The independently operated application is now named Hisab. Visible labels, social previews and page metadata use Hisab. The existing hosting addresses and upstream MIT attribution are retained.

## Merailaka branding

The application is now named Merailaka. Visible labels, page metadata and social previews use the new name.

## Mera Ilaaka branding

The application display name is now Mera Ilaaka (dropping the trailing `?` and separating the words). Visible labels, wordmarks, page metadata and social previews use the updated name, while existing hosting addresses (`merailaka.vercel.app`) and repository links remain unchanged.
