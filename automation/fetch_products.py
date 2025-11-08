from __future__ import annotations

import json
import os
from datetime import datetime
from typing import Any

import feedparser
from dateutil import parser as dateparser
from slugify import slugify

from .settings import load_settings
from .supabase_client import get_client


AMAZON_SLEEP_MONITORS_RSS = (
    "https://www.amazon.com/rss/bestsellers/11965861/ref=zg_bs_11965861_rsslink"
)

MANUAL_PRODUCTS_JSON = os.path.join(os.path.dirname(__file__), "manual_products.json")


def normalize_affiliate_link(url: str, affiliate_tag: str) -> str:
    if not affiliate_tag:
        return url
    if "amazon." in url:
        separator = "&" if "?" in url else "?"
        return f"{url}{separator}tag={affiliate_tag}"
    if "AFFILIATE_TAG" in url:
        return url.replace("AFFILIATE_TAG", affiliate_tag)
    return url


def parse_rss_items(feed_url: str) -> list[dict[str, Any]]:
    feed = feedparser.parse(feed_url)
    items: list[dict[str, Any]] = []
    for entry in feed.entries:
        title = entry.get("title")
        link = entry.get("link")
        summary = entry.get("summary", "")
        if not title or not link:
            continue
        published = entry.get("published") or entry.get("updated")
        created_at = dateparser.parse(published).isoformat() if published else datetime.utcnow().isoformat()
        items.append(
            {
                "title": title,
                "slug": slugify(title),
                "summary": summary,
                "affiliate_url": link,
                "image_url": None,
                "category": "wearable",
                "headline": summary[:120],
                "price": None,
                "specs": {},
                "source_url": link,
                "source_kind": "rss",
                "created_at": created_at,
            }
        )
    return items


def load_manual_products() -> list[dict[str, Any]]:
    if not os.path.exists(MANUAL_PRODUCTS_JSON):
        return []
    with open(MANUAL_PRODUCTS_JSON, "r", encoding="utf-8") as fh:
        data = json.load(fh)
    return data


def upsert_products(records: list[dict[str, Any]]) -> int:
    if not records:
        return 0
    client = get_client()
    response = client.table("products").upsert(records, on_conflict="slug").execute()
    return len(response.data or [])


def main() -> int:
    settings = load_settings()

    rss_products = parse_rss_items(AMAZON_SLEEP_MONITORS_RSS)
    manual_products = load_manual_products()

    combined: list[dict[str, Any]] = []
    for product in rss_products + manual_products:
        product["affiliate_url"] = normalize_affiliate_link(product.get("affiliate_url", ""), settings.affiliate_tag)
        combined.append(product)

    inserted = upsert_products(combined)
    return inserted


if __name__ == "__main__":
    count = main()
    print(f"Upserted {count} products.")

