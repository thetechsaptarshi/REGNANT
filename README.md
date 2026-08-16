# Regnant Motors

Regnant Motors is a responsive, database-backed automotive showroom and concierge application. Its original visual language uses atmospheric gradients, editorial typography, and lightweight CSS motion while preserving the existing catalogue and luxury-commerce direction.

## What is included

- Public showroom with searchable catalogue, cart, contact form, editorial, policy, and 404 states.
- SQLite persistence for products, users, sessions, password resets, orders, messages, posts, and activity log.
- Server-side registration, sign-in, sign-out, password-reset flow, secure HTTP-only sessions, role enforcement, and customer request history.
- Role-aware administration overview for `EDITOR`, `ADMIN`, and `SUPER_ADMIN` users.
- Server validation, rate limiting, parameterized database queries, CSP, secure production cookies, and password hashing via Node's `scrypt`.
- Technical SEO baseline: semantic markup, descriptions, Open Graph metadata, canonical URL, JSON-LD, `robots.txt`, and sitemap.

## Run locally

Requires Node.js 24 or newer (uses Node's built-in SQLite driver).

```powershell
Copy-Item .env.example .env
npm.cmd run dev
```

Open `http://localhost:3000`. The development seed has an administrator for local verification only:

```text
admin@regnant.local
ChangeMe!2026
```

Never use this account or password in production. In production no administrator is seeded: provision the first `SUPER_ADMIN` through a controlled database migration or deployment task.

## Commands

```powershell
npm.cmd run check
npm.cmd test
npm.cmd start
```

## Architecture decisions

The original project was static HTML plus a separate billing prototype. The live web app now uses Node's standard library and `node:sqlite` to avoid an unnecessary dependency footprint. This is suitable for a single-instance deployment. For multi-instance production, move the schema to managed PostgreSQL/SQLite-compatible storage and replace the local session table with a shared store.

All checkout values are recalculated from server-side product records; the browser never supplies a price. Product data is seeded centrally rather than duplicated across pages. Orders are concierge requests rather than payment captures, so no payment provider is implied or simulated.

## Environments and deployment

- **Development:** `.env` with `NODE_ENV=development`; local SQLite at `data/regnant.sqlite`.
- **Staging:** isolated database, unique `SESSION_SECRET`, non-production email provider, and a staging `APP_ORIGIN`.
- **Production:** `NODE_ENV=production`, HTTPS termination, a long random `SESSION_SECRET`, managed database backups, real SMTP, application log collection, and uptime/error monitoring.

Use the included GitHub Actions workflow to run checks and tests on every change. A deployment should run these checks, migrate/back up the database, deploy the application, then hit `/api/health` before traffic is shifted. Keep the prior application release and database backup for rollback.

## Operational notes

- Secrets stay in environment variables and must never be committed.
- The password-reset endpoint only returns its token in non-production as a local-development convenience. Connect an SMTP provider before production.
- Set the production domain in `public/sitemap.xml` and `APP_ORIGIN` before release.
- The legacy `billing_system/` is retained as historical prototype material and is not used by the web request flow.
