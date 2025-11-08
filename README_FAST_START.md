# SleepTech Insider – Fast Start Guide

Your goal: fork this repo, deploy to Vercel, and let the automation fetch sleep gadget products, create AI summaries, publish the site, and send weekly digests. Follow these steps in order – everything uses free tiers.

---

## 0. Prerequisites (already handled)

- ✅ Accounts created for GitHub, Vercel, Supabase, HuggingFace, Resend, Affiliate program.

---

## 1. Fork and Deploy

1. Fork the repository to your GitHub account.
2. In Vercel:
   - Click **Add New… › Project**, choose this repo.
   - Accept default build command (`next build`) and output (`.next`).
   - Set the environment variables (see Section 2).
   - Deploy – Vercel free tier auto-builds and gives you `https://sleeptechinsider.vercel.app`.

---

## 2. Environment Variables (Vercel + GitHub Secrets)

| Variable | Where to set | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel | Copy from Supabase Project Settings › API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel | Supabase anon key |
| `SUPABASE_URL` | GitHub secret | Same as above |
| `SUPABASE_SERVICE_ROLE` | GitHub secret | Supabase service role key |
| `HF_TOKEN` | GitHub secret | HuggingFace access token |
| `RESEND_API_KEY` | GitHub secret | Resend API key |
| `AFFILIATE_TAG` | GitHub secret | Your Amazon (or other) affiliate tag |
| `VERCEL_DEPLOY_HOOK` | GitHub secret | Vercel Deploy Hook URL (Project Settings › Deploy Hooks) |
| `RESEND_FROM_EMAIL` (optional) | GitHub secret | e.g. `SleepTech Insider <onboarding@resend.dev>` until your domain is verified |

Add GitHub secrets at **Repo › Settings › Secrets and variables › Actions**.

---

## 3. Supabase Database Setup

1. In Supabase dashboard, create a new SQL query and paste the contents of `supabase/schema.sql`. Run it once.
2. Open `supabase/seed_products.csv` and replace every occurrence of `AFFILIATE_TAG` (and placeholder IDs such as `XXXXX` / `YYYYY`) with your real tag or affiliate link IDs.
3. Go to Table Editor › `products` › **Import data**. Upload the updated `supabase/seed_products.csv`. Accept defaults.
4. (Optional) Import `supabase/seed_subscribers.csv` if you want sample newsletter subscribers for testing.
5. Under Table Editor, ensure Row Level Security is enabled (SQL already configures read policies).

---

## 4. Local Development (optional but useful)

```bash
pnpm install   # or npm install
pnpm dev       # or npm run dev
```

Variables needed locally: copy the values above into `.env.local`.

---

## 5. Automation Overview

- GitHub Actions cron runs daily:
  - `automation/fetch_products.py` pulls new sleep gadget data (RSS + manual list) into Supabase.
  - `automation/generate_content.py` asks HuggingFace for summaries, updates Supabase records.
  - `automation/trigger_build.py` hits your Vercel deploy hook if new content published.
- Weekly workflow sends digest email via Resend using `automation/send_digest.py`.

Monitor logs under **GitHub › Actions**. All schedules can be adjusted in `.github/workflows/*`.

---

## 6. Launch Checklist (≈20 min total)

- Visit the deployed site, click through products, confirm affiliate tags.
- Subscribe using your email; Resend sends verification.
- Add site to Google Search Console (submit `https://sleeptechinsider.vercel.app/api/sitemap`).
- Share the launch post in one relevant community (template in `templates/community_post.md`).

That’s it. The automation handles daily updates and weekly email. Customize branding/content at your own pace. Need changes? Ask the assistant for the exact file and it will provide the edit. 

