# AqionProcure

Open-source procurement workspace for teams buying in the UAE. It is not tied to one trade. A team chooses the categories it cares about, then searches sample tenders and RFQs, filters them, exports a CSV, and drafts an RFQ with a WhatsApp link.

The records shipped in this repository are **synthetic**. Buyer names, phone numbers, emails, and budgets are placeholders so the screens can be tried without presenting invented notices as live tenders. Real portal homepages are listed separately, and the crawler does not collect from them unless you turn that on.

Licensed under the [MIT License](LICENSE).

## What you can do

- Browse sample tenders and RFQs across sectors.
- Filter by category, emirate, buyer type, urgency, and tender vs RFQ.
- Search titles, buyers, locations, and scope text.
- Export the current view to CSV.
- Open a notice and use the sample WhatsApp or email link.
- Draft an RFQ from the category you picked. You type the budget. The draft can be printed, saved as JSON, or sent with WhatsApp once you enter a number.

## Categories

Edit [`src/config/taxonomy.json`](src/config/taxonomy.json). Set `"enabled": false` on a category or buyer type to hide it from the sidebar, filters, and RFQ form. Notices in a disabled category stay in the file and disappear from the app.

Default categories:

- Construction
- MEP
- Fit-out
- Facilities management
- IT & telecom
- Healthcare & medical supplies
- Oil & gas
- Logistics
- Hospitality
- Government & semi-government services
- General goods & services

Buyer types (separate from categories): government, semi-government, private company, developer or main contractor, facilities operator.

Emirates: Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah.

"Government & semi-government services" is a **category** for work that does not already sit under construction, IT, healthcare, and so on. "Government" and "semi-government" are **buyer types**.

RFQ scope prompts live in [`src/config/rfq-templates.json`](src/config/rfq-templates.json). A category without a template uses a short generic prompt.

## Portals

[`src/config/sources.json`](src/config/sources.json) lists public UAE procurement entry points that are documented on official sites (u.ae, ministry and department sites, or the portal itself). Each row has `crawlEnabled: false`.

Reasons crawling stays off:

- Most of these systems need a supplier login (often UAE PASS).
- Terms for automated collection were not confirmed.
- Some public lists include named contacts. Those are not collected.

Rows with `"url": null` are marked `[TBD]` in `notes`. They are not linked from the app. As shipped, that is Umm Al Quwain government procurement and the Dubai Police tendering platform (u.ae says Dubai Police has its own platform; a public URL was not confirmed).

The optional crawler is [`scripts/live_crawler.py`](scripts/live_crawler.py). With the default config it prints the skip list and writes no notices. It never fills in sample records. If you set `crawlEnabled` to true on a source whose terms you have cleared, the script opens that source's `url` with Playwright and records the page title only. It still does not extract tenders.

```bash
python3 scripts/live_crawler.py
```

`GET /api/scrape` and `POST /api/scrape` search the local sample index. They do not launch the crawler.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3007](http://localhost:3007).

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run start
```

## Stack

Next.js 14 (App Router), TypeScript, Tailwind CSS. The dev server uses port 3007.
