# Builders Terminal

A working rebuild of [buildersterminal.co.uk](https://buildersterminal.co.uk): a London marketplace where customers post building jobs for free and tradesmen receive matching local leads, with a 14-day trial and then £20/month.

See [ANALYSIS_AND_PLAN.md](ANALYSIS_AND_PLAN.md) for the analysis of the original site and the decisions behind this build.

> **Deploying on GoHighLevel?** Use the front-end-only export in [`ghl-export/`](ghl-export) (`npm run build:ghl`), and see [GHL_SETUP.md](GHL_SETUP.md). In that setup GHL handles forms, surveys, calendars, logins and payments.

## Stack

- **Next.js 15** (App Router, TypeScript) with **Tailwind CSS v4**. Design tokens taken from the original stylesheet live in `src/app/globals.css`.
- **Prisma**: SQLite locally. For production, switch `provider` in `prisma/schema.prisma` to `postgresql`.
- **Auth:** email + password (bcrypt). Sessions are signed JWT cookies (`jose`), with roles `CUSTOMER`, `TRADESMAN` and `ADMIN`. Middleware protects `/dashboard`, `/tradesman` and `/admin`.
- **Zod** validation, shared by the browser forms and the API routes.
- **Email:** Nodemailer over SMTP. With no SMTP configured, every email is stored in the database and can be read at `/admin/emails`.
- **Postcodes:** [postcodes.io](https://postcodes.io), which is free and needs no key. It provides geocoding and distance matching.
- **Billing:** Stripe Checkout, Customer Portal and webhooks. This stays switched off until keys are set.

## Getting started

```powershell
npm install
copy .env.example .env      # then edit the values
npm run db:push             # create the database
npm run db:seed             # categories, subcategories, testimonials, admin user
npm run dev
```

Open http://localhost:3000. Sign in as admin using `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (any user type works for admins).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run db:push` | Apply `schema.prisma` to the database |
| `npm run db:seed` | Seed reference data and the admin account |
| `npm run db:reset` | Wipe the database and re-seed |
| `npm run test:smoke` | End-to-end smoke test against a running server: every public route plus the whole customer → tradesman → shortlist workflow (76 checks). Cleans up after itself. |
| `npm run lint` | ESLint |

## Features

**Public site:** home (hero, About, trade directory, testimonials carousel), Advice centre plus 12 articles (auto-generated contents and reading time), 15 area landing pages with the job wizard built in, Tradesmen Membership, How it works, Contact, Privacy, Terms, 404, `sitemap.xml` and `robots.txt`. URLs match the original site. The misspelt `/advice-building-noice` redirects to the corrected slug.

**Post a Job:** a 5-step wizard. Subcategories are loaded per category, every step is validated, and earlier steps can be revisited. Submitting creates or reuses a customer, geocodes the postcode, matches tradesmen and emails everyone involved.

**Matching:** a tradesman gets a lead when the job's category is one of their trades, the job is within their travel radius ("25+" counts as 40 miles), and their trial or membership is active and the account isn't suspended.

**Customers (`/dashboard`):** job list with status filters. Job detail lets them edit, mark in progress, close or reopen, see interested tradesmen with their messages, and shortlist them. Shortlisting shares contact details both ways. There's also an account page for details and password.

**Tradesmen (`/tradesman`):** leads inbox with tabs. A lead shows only the outward postcode until the customer shortlists them. They can register interest with a message or decline. There are also business profile (trades, travel radius, company details), membership/billing and account pages, plus trial and expiry banners.

**Admin (`/admin`):** overview stats; jobs (search, filter, re-match, close or reopen, delete); tradesmen (extend trial, mark paid, cancel, suspend); customers; contact messages; category and subcategory management; email log with preview.

**AI chat assistant:** a chat button on every public page, shown only when `ANTHROPIC_API_KEY` is set. Claude answers from `src/content/assistant.ts` (its rules, the site facts and the advice articles) plus the notes an admin adds at `/admin/chats`, where every chat can be read. It can pass a visitor's message to the team, which appears under Contact messages. `CHAT_MODEL` picks the model and `CHAT_DAILY_LIMIT` caps the cost. When a rule, fee or process changes on the site, update `src/content/assistant.ts` too.

**Auth:** customer sign-up (accepting the terms is required; a guest customer who posted a job can claim the account later), 3-step tradesman sign-up with a live "email already exists" check, login with user type, logout, and forgot/reset password using a single-use token that expires after 60 minutes.

**Security:** bcrypt hashing, httpOnly SameSite cookies, a same-origin check on every state-changing API, rate limits on login, sign-up, job posting, contact and forgot-password, ownership checks on every job and lead, and HTML-escaped email content.

## Configuration still needed

| What | Where | Without it |
| --- | --- | --- |
| SMTP server | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Emails are stored at `/admin/emails` and not sent |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (a £20/month recurring price), `STRIPE_WEBHOOK_SECRET`, with the webhook pointed at `/api/billing/webhook` (`customer.subscription.*` events) | The membership page says online payments aren't set up. Admins can mark members as paid by hand |
| Production database | `DATABASE_URL` (Postgres) | SQLite file |
| Public URL | `APP_URL` | Email links point to localhost |
| AI chat assistant | `ANTHROPIC_API_KEY`, optional `CHAT_MODEL` and `CHAT_DAILY_LIMIT` | The chat button is hidden |
| Facebook Pixel (optional) | `NEXT_PUBLIC_FB_PIXEL_ID` | No tracking |

## Known differences from the original

- **Artwork:** the logo is rendered as text, and the hero mascot, About images and advice banners are original SVG illustrations. To use the original artwork, add the licensed files to `public/images` and swap them into `src/components/illustrations.tsx` and `src/components/layout/Logo.tsx`.
- **Copy:** the advice articles, area pages, privacy policy and terms are newly written. The original contained text copied from MyBuilder. Have the legal pages reviewed before launch.
- **Fixed defects from the original:** dead trade links, wrong footer links, wrong page titles, typos, broken images and the unstyled password-reset page.
- **Logged-in areas:** the original customer and tradesman areas couldn't be inspected without an account, so these dashboards were designed from what the public site describes.
- **Rate limiting** is in-memory, which suits a single server instance. Use Redis or Upstash if you run more than one.
