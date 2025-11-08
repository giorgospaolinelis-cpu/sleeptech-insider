from __future__ import annotations

import datetime as dt
from typing import Any

import httpx

from .settings import load_settings
from .supabase_client import get_client


def render_email(products: list[dict[str, Any]]) -> tuple[str, str, str]:
    subject = f"Sleep Score Sunday · {dt.date.today():%b %d}"
    lines = [
        "<h1>Sleep Score Sunday</h1>",
        "<p>3-minute digest to improve tonight's sleep.</p>",
    ]
    for product in products:
        lines.append("<hr />")
        lines.append(f"<h2>{product['title']}</h2>")
        if product.get("headline"):
            lines.append(f"<p><strong>{product['headline']}</strong></p>")
        if product.get("summary"):
            lines.append(f"<p>{product['summary'][:400]}…</p>")
        if product.get("affiliate_url"):
            lines.append(
                f'<p><a href="{product["affiliate_url"]}">View full review →</a></p>'
            )
    lines.append("<p>Sleep well,<br/>SleepTech Insider</p>")
    html = "\n".join(lines)
    text_lines = ["Sleep Score Sunday", ""]
    for product in products:
        text_lines.append(product["title"])
        if product.get("headline"):
            text_lines.append(product["headline"])
        if product.get("summary"):
            text_lines.append(product["summary"][:200] + "…")
        if product.get("affiliate_url"):
            text_lines.append(product["affiliate_url"])
        text_lines.append("")
    text_lines.append("Sleep well,\nSleepTech Insider")
    text = "\n".join(text_lines)
    return subject, text, html


def main() -> None:
    settings = load_settings()
    if not settings.resend_api_key:
        print("RESEND_API_KEY not set; skipping digest send.")
        return

    supabase = get_client()

    since = (dt.datetime.utcnow() - dt.timedelta(days=7)).isoformat()
    response = supabase.table("products").select("*").gte("created_at", since).order("created_at", desc=True).limit(6).execute()
    products = response.data or []
    if not products:
        print("No new products for digest.")
        return

    subs = supabase.table("subscribers").select("email").execute().data or []
    if not subs:
        print("No subscribers; skipping send.")
        return

    subject, text_body, html_body = render_email(products)
    emails = [s["email"] for s in subs]

    payload = {
        "from": settings.resend_from_email,
        "to": emails,
        "subject": subject,
        "html": html_body,
        "text": text_body,
    }

    response = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {settings.resend_api_key}"},
        json=payload,
        timeout=30,
    )
    response.raise_for_status()

    supabase.table("digests").insert(
        {
            "subject": subject,
            "product_ids": [product["id"] for product in products],
        }
    ).execute()

    print(f"Digest sent to {len(emails)} subscribers.")


if __name__ == "__main__":
    main()

