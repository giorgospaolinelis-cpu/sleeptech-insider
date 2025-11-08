from __future__ import annotations

from supabase import create_client, Client

from .settings import load_settings


_cached_client: Client | None = None


def get_client() -> Client:
    global _cached_client
    if _cached_client is None:
        settings = load_settings()
        _cached_client = create_client(settings.supabase_url, settings.supabase_service_role)
    return _cached_client

