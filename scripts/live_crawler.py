#!/usr/bin/env python3
"""Optional crawler for public UAE procurement portals.

Reads src/config/sources.json. A source is requested only when crawlEnabled
is true. The shipped config leaves every source disabled: portals are
login-gated, or their terms for automated collection were not confirmed.

This script never invents notices, buyers, or contact details. When a source
is enabled it opens that source's documented URL with Playwright and records
the HTTP status and page title only.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCES = ROOT / "src" / "config" / "sources.json"


def load_sources(path: Path) -> list[dict]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    sources = payload.get("sources")
    if not isinstance(sources, list):
        raise SystemExit(f"{path} does not contain a sources array")
    return sources


def main() -> int:
    parser = argparse.ArgumentParser(description="Optional UAE procurement portal crawler")
    parser.add_argument("--sources", default=str(DEFAULT_SOURCES), help="Path to sources.json")
    parser.add_argument(
        "--output",
        default="",
        help="Optional path for the JSON run report. Notices are never written into the sample index.",
    )
    args = parser.parse_args()

    sources = load_sources(Path(args.sources))
    skipped = []
    enabled = []
    for source in sources:
        if source.get("crawlEnabled") is True and source.get("url"):
            enabled.append(source)
            continue
        reason = source.get("notes") or "crawlEnabled is false"
        skipped.append(
            {
                "id": source.get("id"),
                "name": source.get("name"),
                "crawlStatus": source.get("crawlStatus"),
                "reason": reason,
            }
        )

    report = {
        "notices": [],
        "skipped": skipped,
        "visited": [],
        "message": "",
    }

    if not enabled:
        report["message"] = (
            "No source has crawlEnabled set. Live collection is off. "
            "See src/config/sources.json. This run did not invent records."
        )
        print(report["message"])
        for item in skipped:
            print(f"  skip {item['id']}: {item['crawlStatus']}")
        write_report(args.output, report)
        return 0

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print(
            "Playwright is not installed. Install it before enabling a source: "
            "pip install playwright && playwright install chromium",
            file=sys.stderr,
        )
        return 1

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()
        for source in enabled:
            url = source["url"]
            try:
                response = page.goto(url, timeout=20000, wait_until="domcontentloaded")
                status = response.status if response else None
                title = page.title()
                report["visited"].append(
                    {
                        "id": source.get("id"),
                        "url": url,
                        "httpStatus": status,
                        "title": title,
                        "noticesExtracted": 0,
                    }
                )
                print(f"visited {source.get('id')} status={status} title={title!r} notices=0")
            except Exception as error:  # noqa: BLE001 - report and continue
                report["visited"].append(
                    {
                        "id": source.get("id"),
                        "url": url,
                        "error": str(error),
                        "noticesExtracted": 0,
                    }
                )
                print(f"failed {source.get('id')}: {error}", file=sys.stderr)
        browser.close()

    report["message"] = (
        "Visited enabled homepages only. Notice extraction is not implemented, "
        "so this run added no tender or RFQ records."
    )
    print(report["message"])
    write_report(args.output, report)
    return 0


def write_report(output: str, report: dict) -> None:
    if not output:
        return
    destination = Path(output)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"wrote {destination}")


if __name__ == "__main__":
    raise SystemExit(main())
