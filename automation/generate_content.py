from __future__ import annotations

import asyncio
import json
from typing import Any

import httpx

from .settings import load_settings
from .supabase_client import get_client


PROMPT_TEMPLATE = """You are writing for a sleep technology review site.
Device: {title}
Existing summary: {summary}
Specs: {specs}
Task: Draft a concise 220-word review for quantified-self enthusiasts. Structure with:
1. Two-sentence overview.
2. Three bullet points under "Why it stands out".
3. Pros (2) and Cons (2) bullet lists.
4. A short paragraph called "Nightly routine integration".
Keep tone authoritative but friendly. Mention any important metrics (HRV, sleep staging, temperature control, etc.).
"""

HUGGINGFACE_MODEL = "tiiuae/falcon-7b-instruct"


async def request_summary(client: httpx.AsyncClient, token: str, payload: dict[str, Any]) -> str:
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post(
        f"https://api-inference.huggingface.co/models/{HUGGINGFACE_MODEL}",
        headers=headers,
        json=payload,
        timeout=120,
    )
    response.raise_for_status()
    data = response.json()
    if isinstance(data, list) and data:
        generated = data[0].get("generated_text", "").strip()
        return generated
    if isinstance(data, dict):
        return data.get("generated_text", "").strip()
    return ""


async def generate_for_product(product: dict[str, Any], token: str) -> str:
    prompt = PROMPT_TEMPLATE.format(
        title=product["title"],
        summary=product.get("summary") or "No summary yet.",
        specs=json.dumps(product.get("specs") or {}, ensure_ascii=False),
    )
    async with httpx.AsyncClient() as client:
        text = await request_summary(client, token, {"inputs": prompt, "parameters": {"max_new_tokens": 380}})
    return text


async def main() -> int:
    settings = load_settings()
    if not settings.hf_token:
        raise RuntimeError("HF_TOKEN environment variable is required.")

    supabase = get_client()
    response = supabase.table("products").select("*").is_("summary", None).limit(10).execute()
    products = response.data or []
    if not products:
        return 0

    tasks = [generate_for_product(product, settings.hf_token) for product in products]
    summaries = await asyncio.gather(*tasks, return_exceptions=True)

    updates = []
    for product, summary in zip(products, summaries):
        if isinstance(summary, Exception):
            continue
        updates.append({"id": product["id"], "summary": summary})

    if not updates:
        return 0

    supabase.table("products").upsert(updates).execute()
    return len(updates)


if __name__ == "__main__":
    total = asyncio.run(main())
    print(f"Updated {total} product summaries.")

