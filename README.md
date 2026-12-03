# Mera Elaka

**Pin a place. Know who's responsible.**

Mera Elaka is a civic data and accountability platform. Search or select a Bengaluru ward to find its boundaries, representative records, available spending data and civic contacts. Across India, explore Lok Sabha constituencies and track reported costs and timelines for central government projects.

[Try Mera Elaka](https://merailaka.vercel.app) · [Report a problem](https://github.com/LionStone-1/merailaka/issues) · [Contribute](CONTRIBUTING.md)

For the startup vision and Bengaluru–Delhi pilot, see the [one-page brief](docs/mera-elaka-one-pager.md), [investor pitch brief](docs/mera-elaka-investor-pitch.md), [business and operating plan](docs/india-business-plan.md), and [market evidence](docs/india-market-evidence.md). The [Gwalior pitch pack](pitch/README.md) includes the final deck, presenter script, survey questions, and demo backup.

## Explore Bengaluru wards

Open the Bengaluru map and search for a ward or select a place. A ward record opens beside the map, with its corporation, ward number and representative information.

![Bengaluru ward boundaries with the Jayanagar East ward record open beside the map.](docs/screenshots/bengaluru-ward.png)

*Jayanagar East ward view. This screenshot illustrates the interface. Check the official roster for current officeholders.*

Some historical records use former ward boundaries. Mera Elaka uses map overlap to associate those records with current wards and labels estimates in the ward view.

The ward record has four sections:

| Section | What you can look for |
| --- | --- |
| **Representatives** | Elected representatives, affidavit records and available performance information |
| **Spending** | Budgets, work orders, tenders and contractor records |
| **Local services** | Neighbourhood infrastructure, amenities, environmental indicators and civic reports |
| **Contacts & help** | Civic agency contacts, local offices and help drafting an RTI application |

Ask Mera Elaka answers questions about available civic records. The Right to Information (RTI) tool drafts requests for residents to review and submit. Both tools require AI service configuration.

## Get help with a civic issue

[Civic Help](https://merailaka.vercel.app/civic-help) points residents to official complaint channels and lets them save complaint references privately in their browser. The [Delhi pilot](https://merailaka.vercel.app/civic-help?city=delhi) covers MCD areas only, excluding NDMC and Delhi Cantonment. It links to MCD's official ward finder and does not provide Delhi pin-to-ward lookup. Saved status is manual, not an official update.

## Explore parliamentary constituencies

Search by constituency or MP, filter by state, and select a constituency to see its available representative records.

![India map showing parliamentary constituency boundaries, constituency search and a state filter.](docs/screenshots/india-map.png)

## Track public projects

The central project tracker collects sanctioned costs, revised completion dates and reported progress from monthly Ministry of Statistics and Programme Implementation (MoSPI) reports. In Bengaluru, a separate set of local project records links projects to responsible agencies, sources and affected wards where available. [Bengaluru project records](https://merailaka.vercel.app/bengaluru/projects) · [Central project tracker](https://merailaka.vercel.app/india/projects)

![Central project tracker showing cost changes, schedule delays and reported progress, with sorting and state filters.](docs/screenshots/project-tracker.png)

*The central project tracker displaying figures from the September 2026 report.*

You can sort by cost overrun, schedule slip, time without an update or project size, and narrow the list by state. Individual project pages provide more detail on the available records.

Screenshots were captured from the live site on 2 December 2026.

## Data sources and coverage

Mera Elaka aggregates public records and open datasets from sources including OpenCity, DataMeet, the Karnataka Public Procurement Portal, Election Commission affidavits via MyNeta, CIVIC Bengaluru and OpenStreetMap.

Coverage varies by ward, dataset and time period. Check the reporting period and record type before interpreting budget figures, and consult the original affidavits for the status of declared cases.

For a closer look, see the [data source catalog](docs/data-sources.md), [civic data documentation](wiki/docs/index.md) and [deployment coverage notes](DEPLOYMENT_STATUS.md). If you find an outdated or incorrect record, please [open an issue](https://github.com/LionStone-1/merailaka/issues) with the page and a source for the correction.

## Run it locally

You'll need **Node.js 24** and npm. The web app includes its own API routes.

```sh
git clone https://github.com/LionStone-1/merailaka.git
cd merailaka/apps/web
npm ci
```

Copy `.env.example` to `.env.local` inside `apps/web/`. For a first look at the India pages without setting up a database, use:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_KAUN_INDIA_FIXTURES=1
```

Then start the development server:

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000). Fixture mode uses committed sample records for the India pages. The database-backed Bengaluru features, reports and AI tools require their corresponding services; a sample-data preview won't reproduce every live feature shown above.

### Connect the services you need

The full configuration reference is [apps/web/.env.example](apps/web/.env.example). Keep local credentials in `.env.local` and hosted credentials in your deployment's secret settings.

| Setting | What it enables |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public database access |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged database operations on the server |
| `GROQ_API_KEY` | Ask Mera Elaka and RTI drafting |
| `GROQ_ASK_KAUN_MODEL` | Optional Groq model override |
| `OPENAI_API_KEY` | Optional research and automation features |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting |
| `CRON_SECRET` | Authentication for maintenance endpoints |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional operational notifications |

Some configuration keys retain historical names to stay compatible with existing deployments. Server credentials, especially the service-role key, must remain private.

Database migrations live in `supabase/`, and local database helpers live in `scripts/local-db/`. Run `npm ci` from the repository root to install their dependencies, then `npm run db:doctor` to check prerequisites. Review the database documentation and scripts before running a sync, reset or migration against your own database.

## Project structure

The interface uses Next.js, React, TypeScript, Tailwind CSS and Leaflet. Supabase provides PostgreSQL and PostGIS for civic records and spatial lookups. Source adapters bring records into the database; the web app reads them through API routes and PostgREST/RPC. The live web application is hosted on Vercel.

| Directory | Where to start |
| --- | --- |
| `apps/web/` | Pages, map components and application logic |
| `apps/web/app/api/` | Civic APIs, reports, AI tools and maintenance endpoints |
| `supabase/` | Schema, migrations and database configuration |
| `scripts/` | Source adapters, loaders, refresh jobs and local database tools |
| `data/`, `cities/` | Committed data and city configuration |
| `wiki/` | Source notes, methodology and civic reference pages |
| `tests/` | Tests for data handling and application behaviour |
| `.github/workflows/` | Active CI and data workflows |

Archived workflows in `.github/upstream-workflows/` are reference material, not active schedules.

## Development checks

From the repository root, install the tooling dependencies and run the Node tests:

```sh
npm ci
npm test
```

From `apps/web/`, run:

```sh
npm run typecheck
npm run lint
npm run build
```

These checks don't verify live credentials, database permissions or scheduled ingestion. Those need to be checked in the environment where the relevant service runs.

## Contributing

I work on Mera Elaka as a collaborator. If you're looking for a place to start, a source-backed correction to a ward record, a note on missing data or a keyboard accessibility fix all make useful contributions.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and open a focused pull request against `main`. To propose another city, use the [city request template](https://github.com/LionStone-1/merailaka/issues/new?template=city-request.yml&labels=city-request). Include the boundary files or public data sources you know about so there's a concrete starting point.

Please keep source citations and redistribution terms with any data you contribute. Don't commit credentials, private citizen reports or personal contact details.

## License and credits

Mera Elaka builds on open-source work and public data contributed by others. The code is MIT licensed; the original copyright and permission notice is preserved in [LICENSE](LICENSE), with attribution in [NOTICE.md](NOTICE.md).

Datasets keep their own licenses and source requirements. The code license doesn't replace those terms.
