# Merailaka

**Pin a place. Know who's responsible.**

I'm a collaborator on Merailaka, a civic accountability project for India. It brings ward boundaries, elected representatives, public spending and civic contacts into one place, starting with Bengaluru. There's also an India map for parliamentary constituencies and a tracker for central government projects.

The question at the centre of it is straightforward: **what can I find out about the place where I live, and who can I approach when something needs attention?**

Merailaka starts with a location. From there, you can explore the records connected to that area and follow their sources. I'll walk through the main views below, then explain how to run the project yourself.

[Try Merailaka](https://merailaka.vercel.app) · [Report a problem](https://github.com/LionStone-1/merailaka/issues) · [Contribute](CONTRIBUTING.md)

## Start with your neighbourhood

Open the Bengaluru map and search for a ward or select a place. A ward record opens beside the map, with its corporation, ward number and representative information.

![Bengaluru ward boundaries with the Jayanagar East ward record open beside the map.](docs/screenshots/bengaluru-ward.png)

*Jayanagar East on the live site. The note below the ward name explains how older records are mapped to the current boundaries.*

That note matters. A work order collected under an older ward boundary cannot always be assigned directly to a new ward. Merailaka uses map overlap to connect some historical records to the current boundaries, and labels those estimates so you can tell how a figure was derived.

The ward record has four sections:

| Section | What you can look for |
| --- | --- |
| **Who** | Elected representatives, affidavit records and available performance information |
| **Spend** | Budgets, work orders, tenders and contractor records |
| **Citizen** | Neighbourhood infrastructure, amenities, environmental indicators and civic reports |
| **Reach** | Civic agency contacts, local offices and help drafting an RTI application |

Ask Merailaka adds a way to ask questions about the available civic records. The RTI tool helps draft a request that you can review and submit yourself. Both need the relevant AI service configuration; coverage in the other sections depends on the underlying datasets.

## Look beyond a ward

The India view lets you explore parliamentary constituencies, search for a constituency or MP, and filter the map by state. Selecting a constituency takes you into its available representative and public records.

![India map showing parliamentary constituency boundaries, constituency search and a state filter.](docs/screenshots/india-map.png)

*The national map provides a geographic starting point for exploring Lok Sabha constituencies.*

Ward and parliamentary boundaries answer different questions. I've kept that distinction in this walkthrough: the Bengaluru view is for local civic records, while the India view is for parliamentary representation and national project records.

## Follow a project's cost and timeline

The central project tracker brings together sanctioned costs, reported cost changes, completion-date changes and progress from MoSPI reports. It keeps monthly records so changes can be followed over time.

![Central project tracker showing cost changes, schedule delays and reported progress, with sorting and state filters.](docs/screenshots/project-tracker.png)

*The live tracker displaying the September 2026 report. The reporting period is shown above the records; these figures should be read in that context.*

You can sort by cost overrun, schedule slip, time without an update or project size, and narrow the list by state. Individual project pages provide more detail on the available records.

All three screenshots were captured from the live website on **2 December 2026**. They show the deployed interface and its records at that time; local changes may appear before the next deployment.

## A note about the data

I want readers to be able to follow a number back to its source. Merailaka aggregates public records and open datasets from sources including OpenCity, DataMeet, KPPP, Election Commission affidavits via MyNeta, CIVIC Bengaluru and OpenStreetMap.

The dates and limits of those records are part of the explanation. A historical budget estimate is not current expenditure. A missing work order does not establish that no work happened. An affidavit's declared case is not a conviction, and an older representative record may need verification against the current term.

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
| `GROQ_API_KEY` | Ask Merailaka and RTI drafting |
| `GROQ_ASK_KAUN_MODEL` | Optional Groq model override |
| `OPENAI_API_KEY` | Optional research and automation features |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting |
| `CRON_SECRET` | Authentication for maintenance endpoints |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional operational notifications |

Some configuration keys retain historical names to stay compatible with existing deployments. Server credentials, especially the service-role key, must remain private.

Database migrations live in `supabase/`, and local database helpers live in `scripts/local-db/`. Run `npm ci` from the repository root to install their dependencies, then `npm run db:doctor` to check prerequisites. Review the database documentation and scripts before running a sync, reset or migration against your own database.

## How the project fits together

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

## Check your changes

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

## Work on it with us

I'm working on this as part of a shared project. Contributions can be as practical as correcting a ward record with a reliable source, documenting a dataset's gaps, improving keyboard navigation or adding an adapter for another city.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and open a focused pull request against `main`. To propose another city, use the [city request template](https://github.com/LionStone-1/merailaka/issues/new?template=city-request.yml&labels=city-request). Include the boundary files or public data sources you know about so there's a concrete starting point.

Please keep source citations and redistribution terms with any data you contribute. Don't commit credentials, private citizen reports or personal contact details.

## License and credits

Merailaka builds on open-source work and public data contributed by others. The code is MIT licensed; the original copyright and permission notice is preserved in [LICENSE](LICENSE), with attribution in [NOTICE.md](NOTICE.md).

Datasets keep their own licenses and source requirements. The code license doesn't replace those terms.
