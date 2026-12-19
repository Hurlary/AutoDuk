# AutoDuk Ops Console

Internal CRM for AutoDuk's auto-insurance deductible subscription business — leads, customers, claims, and support in one console.

## What it does

- **Dashboard** — MRR, active subscribers, open claims, resolution time, live activity feed
- **Leads** — Kanban pipeline (New → Contacted → Qualified → Converted / Lost), drag-and-drop, notes, assignment, calculator context
- **Customers** — plans, tenure, vehicles, claim history; syncs from Stripe webhooks
- **Claims** — review queue with automatic eligibility checks (3-month tenure + 1 claim / 12 months), document list, approve / deny / request-info with audit timeline
- **Support** — shared inbox for contact-form tickets with assignment and status
- **Affiliate program** — Supabase-authenticated partner accounts, private partner records, staff approval, payout preferences, verified-referral ledger, and balance-checked payout requests. Sales and commissions are manually verified/recorded; automated click attribution and payment processing are not connected.

## Stack

React + TypeScript + Vite + Tailwind + shadcn/ui. Data layer targets **Supabase** (Auth, Postgres + RLS, Storage for claim documents). Stripe remains the billing engine.

## Run locally

```bash
npm install
npm run dev
```

## Connect Supabase for live accounts

1. Create a project at supabase.com
2. In the SQL editor, run `supabase/schema.sql`, then `supabase/affiliate-portal.sql`.
3. Keep Supabase email confirmation enabled and set the site's URL/redirect URL to the deployed site.
4. Create an administrator user in Supabase Auth, then assign its profile a staff role:

   ```sql
   insert into public.profiles (id, full_name, email, role)
   select id, 'AutoDuk Admin', email, 'admin'
   from auth.users
   where email = 'YOUR_ADMIN_EMAIL'
   on conflict (id) do update set role = 'admin';
   ```

5. Copy `.env.example` to `.env` for local work and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Supabase project settings.
6. Never put a Supabase service-role key in the site, `.env`, or GitHub Actions. Only the public anon key belongs in this browser app; database access is restricted by RLS.

Without those two Vite variables, the site deliberately stays in demo mode and does not accept real partner applications. Staff sign-in requires a Supabase Auth user with an `admin` or `agent` profile.

### Affiliate program: what is and is not live

With Supabase configured, partner registration, email confirmation, sign-in, private account data, staff approval, verified referral entry, payout requests, and payout status persist in the database. Staff can record an eligible sale in the Affiliates console after verifying payment; partners request payouts from their verified balance, and staff mark them paid after sending money manually.

The site does **not** yet track link clicks or automatically match customer signups/payments to referral codes. The existing customer signup is not a real paid checkout. Stripe webhooks (or equivalent payment-provider integration), recurring commission/refund/cancellation handling, fraud controls, and automatic payouts are future work. Until then, verify sales outside the portal and enter commissions manually. Have the program terms reviewed before accepting partners.

## Deploy to GitHub Pages

The app builds to static files (`dist/`), so GitHub Pages can host it as-is.
A ready-made workflow ships in `.github/workflows/deploy.yml`.

**One-time setup:**

```bash
git init
git add .
git commit -m "AutoDuk — marketing site, customer portal, staff CRM"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then in the GitHub repo:

1. **Settings → Pages → Source:** choose **GitHub Actions**
2. Push (or re-run the workflow) — the site goes live at
   `https://<your-username>.github.io/<repo-name>/`

**Live data:** add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under
**Settings → Secrets and variables → Actions**. The next deploy builds with the
public anon key; RLS is what protects private records.

### GoDaddy static hosting

Build the site with the Supabase variables configured in a local `.env` file:

```bash
npm ci
npm run build
```

Upload the **contents** of `dist/` to the GoDaddy hosting document root (commonly `public_html`). After future code changes, rebuild and upload `dist/` again. The GoDaddy domain/DNS is configured separately and can point to that hosting account later.
