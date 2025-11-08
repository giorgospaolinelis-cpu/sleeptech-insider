from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass
class Settings:
    supabase_url: str
    supabase_service_role: str
    affiliate_tag: str
    hf_token: str | None
    vercel_deploy_hook: str | None
    resend_api_key: str | None
    resend_from_email: str


def load_settings() -> Settings:
    supabase_url = os.environ["SUPABASE_URL"]
    supabase_service_role = os.environ["SUPABASE_SERVICE_ROLE"]
    affiliate_tag = os.environ.get("AFFILIATE_TAG", "")
    hf_token = os.environ.get("HF_TOKEN")
    vercel_deploy_hook = os.environ.get("VERCEL_DEPLOY_HOOK")
    resend_api_key = os.environ.get("RESEND_API_KEY")
    resend_from_email = os.environ.get("RESEND_FROM_EMAIL", "SleepTech Insider <onboarding@resend.dev>")

    return Settings(
        supabase_url=supabase_url,
        supabase_service_role=supabase_service_role,
        affiliate_tag=affiliate_tag,
        hf_token=hf_token,
        vercel_deploy_hook=vercel_deploy_hook,
        resend_api_key=resend_api_key,
        resend_from_email=resend_from_email,
    )

