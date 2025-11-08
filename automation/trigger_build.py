from __future__ import annotations

import httpx

from .settings import load_settings


def main() -> None:
    settings = load_settings()
    if not settings.vercel_deploy_hook:
        print("VERCEL_DEPLOY_HOOK not set; skipping.")
        return

    response = httpx.post(settings.vercel_deploy_hook, timeout=30)
    response.raise_for_status()
    print("Triggered Vercel deploy.")


if __name__ == "__main__":
    main()

