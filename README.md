# Aqion Procure AI

Open Source Next.js portal for browsing seeded UAE tender and RFQ records, Indian recruitment contacts, and technical-worker leads in one dark-themed UI.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](https://www.typescriptlang.org/)

## Overview

Procurement and manpower desks often keep UAE MEP and fit-out requirements, vendor contacts, and overseas technician leads in separate notes. Aqion Procure AI loads those records from files in this repository and lets you search, filter, export, and open a WhatsApp or phone link from the browser.

The tender list, agencies, vendors, and most worker profiles are committed seed data. They are not fetched live from Tejari, DEWA, Dubai Municipality, or other portals. One optional Python script can open public TikTok tag pages and a YellowPages URL with Playwright and write matches into `src/data/liveScrapedLeads.json`.

## Features

- **UAE tenders and RFQs.** `src/data/uaeTendersRfqs.ts` holds 25 records. The procurement tab filters them by text, service domain, emirate, urgency, and client type. A portal control calls `POST /api/scrape`, which filters that same local list and returns a crawl-shaped JSON payload. It does not request the named portals. Each row can open a detail modal (print or JSON download), a `tel:` link, or a prefilled WhatsApp link. The tab can download a CSV.
- **Service catalog and RFQ draft.** Eight categories and 25 sub-services in `src/data/procurementServices.ts` include scope lines and typical AED rate ranges. The RFQ modal multiplies the selected rate range by a quantity, lets you pick seeded vendors from `src/data/uaeVendors.ts` (10 records), then prints the page or downloads JSON. It does not send the draft anywhere.
- **India and Kerala manpower.** Eight agency records, two Facebook-ad fixtures with ten comment leads, and nine technician profiles. Sub-tabs cover agencies, comment leads, technicians, and a scraper console. CSV export and WhatsApp links are available on the data tabs. The console prints fixed log lines in the browser and posts to `/api/scrape`. That post filters local tenders unless the platform string is one of the live-crawler triggers described below.
- **Workers at or under 10 AED per hour.** Sixteen seeded worker records, plus whatever is in `src/data/liveScrapedLeads.json`, and six UAE manpower-supply agency records. Filters cover rate, trade, visa status, emirate, and live-scraped only. The tab loads `GET /api/scrape?target=workers_under_10` and can export CSV or open WhatsApp. Its live-crawl button sends `action: "live_crawl"`.
- **Analytics.** Sums and bar splits of the seeded tender list by service domain and emirate, plus total and average estimated budget. One insight sentence in the analytics panel is static copy, not a calculated result.
- **Shell.** Dark theme, sidebar clocks for Asia/Dubai and Asia/Kolkata, domain and emirate shortcuts, a mobile drawer, and a search box that filters the active list. Dev and production npm scripts listen on port 3007.

The eight service domains are Electrical & Power, Plumbing & Drainage, Air Conditioning & Ventilation, Smart Home & Automation, Security & Access, Specialist Equipment Installation, Ceilings, Finishes & Fit-Out, and Documentation & Support.

## Tech stack

- [Next.js 14](https://nextjs.org/) App Router, React 18, TypeScript
- Tailwind CSS, PostCSS, Autoprefixer
- [Lucide](https://lucide.dev/) icons
- Optional crawler: Python 3 and [Playwright](https://playwright.dev/python/) (sync API)

`package.json` also depends on `clsx` and `tailwind-merge`. The current `src` tree does not import them.

## Architecture

```mermaid
flowchart LR
  Browser[Browser UI]
  API["Next.js route /api/scrape"]
  Seed["Seed modules in src/data"]
  Live["src/data/liveScrapedLeads.json"]
  Py["scripts/live_crawler.py"]

  Browser --> Seed
  Browser --> API
  API --> Seed
  API --> Live
  API -->|"POST action live_crawl"| Py
  Py --> Live
```

The home page reads the TypeScript seed modules directly. `GET /api/scrape` filters those modules and merges `liveScrapedLeads.json` for the workers target. `POST /api/scrape` with `action` `live_crawl`, or with a platform string containing `tiktok`, `worker`, or `social`, runs the Python script. Any other POST filters the local tender array. The script writes JSON back to disk. If a crawl returns fewer than three leads, the script appends two hardcoded sample leads before saving.

## Prerequisites

- Node.js and npm. This repository was installed and built with Node.js 22.
- A modern browser.
- Python 3, only if you run `scripts/live_crawler.py` or the in-app live crawl.
- Playwright's Chromium build, only for that crawler. The UI and `npm run build` do not need it.

## Local setup

```bash
git clone https://github.com/Jaferdecodesai/AqionProcureAI.git
cd AqionProcureAI
npm install
```

No environment variables are required. `.env.example` documents that. You can skip copying it. If you add a secret later:

```bash
cp .env.example .env.local
```

Put real values only in `.env.local`. That file is gitignored. `.env.example` stays tracked and must not contain real secrets.

Optional crawler:

```bash
python3 -m pip install playwright
python3 -m playwright install chromium
```

## Usage

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3007](http://localhost:3007).

Production:

```bash
npm run build
npm run start
```

`npm run start` also uses port 3007.

`npm run lint` runs `next lint`. No ESLint config is committed, so that command prompts for setup and exits non-zero. There is no `npm test` script. See [Contributing](CONTRIBUTING.md).

### API

`GET /api/scrape` accepts `target`, `query`, `region`, `domain`, `portal`, and `maxRate`.

```bash
curl "http://localhost:3007/api/scrape?target=tenders&domain=Electrical"
curl "http://localhost:3007/api/scrape?target=workers_under_10&maxRate=10"
curl "http://localhost:3007/api/scrape?target=all"
```

`target` may be `all`, `tenders`, `workers_under_10`, `uae_agencies`, `agencies`, `facebook_leads`, or `job_seekers`. Unknown targets return success with empty section data.

Filter local tenders (this does not crawl external sites):

```bash
curl -X POST http://localhost:3007/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"portal":"all","searchKeyword":"electrical","domain":"Electrical","emirate":"Dubai"}'
```

Run the Python crawler from the API (needs Playwright, and the dev server process must be allowed to execute `python3`):

```bash
curl -X POST http://localhost:3007/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"action":"live_crawl","searchKeyword":"electrician plumber 10 aed","maxHourlyRate":10}'
```

Or run the script directly:

```bash
python3 scripts/live_crawler.py \
  --query "electrician plumber 10 aed" \
  --max-rate 10 \
  --output src/data/liveScrapedLeads.json
```

The workers tab in the UI calls the same live-crawl path. The India/Kerala scraper console does not, unless its platform value contains `tiktok`, `worker`, or `social`.

## Project structure

```
.
├── LICENSE                          # MIT License
├── scripts/live_crawler.py          # Optional Playwright crawler
├── src/app/layout.tsx               # Root layout and metadata
├── src/app/page.tsx                 # Tab shell
├── src/app/api/scrape/route.ts      # GET filter and POST crawl/filter
├── src/components/                  # Tabs, sidebar, and modals
├── src/data/                        # Seed records and live scrape cache
├── src/types/index.ts               # Shared record types
├── next.config.js
├── tailwind.config.js
└── package.json
```

`src/components/Header.tsx` is not imported by the current page. The home page renders its own top bar.

## Roadmap

This repository has no published roadmap. Suggest work through a [feature request](.github/ISSUE_TEMPLATE/feature_request.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

Aqion Procure AI is released under the [MIT License](LICENSE). It is maintained by [AqionLabs](https://aqionlabs.ai).

Bundled third-party assets keep their own licenses (for example CC BY music credits and fonts). npm dependencies keep the licenses recorded in `package-lock.json`.

## Credits

Built by Mohammed Jafer at AqionLabs (https://aqionlabs.ai).
