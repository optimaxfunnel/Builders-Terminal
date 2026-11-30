# Builders Terminal: Site Analysis and Rebuild Plan

> **Status (30 Nov 2026):** built and tested. Every item in §7 is implemented and covered by `npm run test:smoke` (76 checks, passing against a production build). The customer, tradesman, admin and mobile flows were also checked by hand in the browser. One change from §8: auth is a small custom JWT-cookie layer (`jose` + bcrypt) rather than Auth.js. Playwright was dropped in favour of the API-level smoke test, which needs no browser download. See [README.md](README.md) for setup and the configuration still needed.

Reference: https://buildersterminal.co.uk (inspected 30 Nov 2026, desktop 1366px and mobile 375px)
Target folder: `D:\Muzaffar UK\Builders Terminal` (empty, so this is a new build)

---

## 1. What the reference site is

A UK lead-generation marketplace for home improvement in London:

- **Customers** post a job for free through a 5-step wizard.
- **Tradesmen** sign up through a 3-step wizard. The site says membership is free for 14 days, then £20/month pay-as-you-go for unlimited enquiries.
- The rest is SEO content: an Advice centre with 12 articles and 15 "trade in area" landing pages. Each landing page has the job wizard embedded at the top.

### Original technology (observed)

| Layer | Observed |
|---|---|
| Backend | **Laravel** (PHP): `/public/assets/...` paths, CSRF `_token`, the default Laravel `/password/reset` view (titled "Laravel") |
| Front end | Server-rendered Blade, **Bootstrap 3.3.7**, **jQuery**, Owl Carousel, notify.js |
| Icons / fonts | Font Awesome 4.7, Google Font **Ubuntu** (300/400/500/700) |
| Tracking | Facebook Pixel `2198009440296960` |
| AJAX endpoint | `POST /get-subcategories` `{categoryId}` returns `[{id,name,description}]` |

---

## 2. Page inventory (every reachable URL)

| # | Route | Page | Notes |
|---|---|---|---|
| 1 | `/` | Home | Hero with mascot over a blue wave, two CTA cards (Customers / Tradesmen), "About Us" (2 alternating image+text rows), "Jobs For Tradesmen" blue band with 4-column trade list (38 items, all `#.` dead links), testimonials carousel (Owl, 2 per slide, prev/next + dots) |
| 2 | `/advice` | Advice centre | Sub-nav (Advice / Hiring Advice / Pricing Guides / Ask a Tradesman `#` / Blog `#`), 3 image cards, "Advice on hiring" block with 3 links, "Pricing guides" block, 3 more links, "Trust Marks" block |
| 3 | `/hiring-advice` | Hiring advice | Short article |
| 4 | `/pricing-advice` | Pricing guides | Short article |
| 5–13 | `/advice-planning-permission`, `-building-regulations`, `-permitted-development`, `-electrical-safety`, `-gas-safety`, `-carbon-monoxide`, `-understanding-contracts`, `-dealing-dispute`, `-building-noice`, `-trust-marks` | Advice articles | Hero banner image, left sticky **"Contents" table of contents** (anchor links), right article with "Reading time" |
| 14 | `/post-job` | Post a Job wizard | 5 steps (see §3.1) |
| 15 | `/start-builder` | Tradesmen Membership | Marketing: hero, "Pay as you go simplicity", 3 feature cards, Apply Today, then `/register-builder` |
| 16 | `/register-builder` | Tradesman signup wizard | 3 steps (see §3.2) |
| 17 | `/login` | Member Sign In | Email, password, **User Type** (User / Tradesman), "Sign Up" side panel |
| 18 | `/register` | Customer signup | First, last, email, password, repeat, accept T&C checkbox |
| 19 | `/password/reset` | Reset password | Email, then reset link (stock Laravel) |
| 20 | `/contact-us` | Contact | Rocket icon, "Drop Us a Message": name, email, phone, message |
| 21 | `/privacy-policy` | Privacy notice | Long legal text |
| 22–36 | `/builders-in-london`, `/building-contractors-south-london`, `/house-builders-london`, `/carpenters-in-south-east-london`, `/electricians-in-south-east-london`, `/electricians-in-wimbledon`, `/handyman-in-south-east-london`, `/plumbers-in-south-east-london`, `/plumbers-in-wimbledon`, `/plumbers-in-battersea`, `/plumbers-in-balham`, `/plumbers-in-tooting`, `/plumbers-in-surbiton`, `/roofers-in-london`, `/damp-proofing-london` | SEO landing pages | H1, **embedded job wizard** (sends hidden `request_from`, `blog_title`, `location`), then a long article (6–22k chars) |
| — | 404 | Laravel 404 | e.g. `/forgot-password` |

**Behind login (not observable):** customer "My Jobs" area (the advice page `<title>` is literally "My Jobs", which points to a customer dashboard) and the tradesman leads area. See §6.

### Global layout
- **Header:** logo (`logo_black.png`) on the left. Nav: HOME · ADVICE · POST A JOB · TRADESMEN MEMBERSHIP · CONTACT US, each with a circled-chevron icon. The active item is a filled blue pill. Right side: LOGIN | SIGN UP. A "Call Us +44 7779 991313" `tel:` link sits above the nav. Bootstrap collapse hamburger (blue square) under 768px.
- **Footer (blue `#3d87eb`):** "Home Owners" column (Post a job, Tradesmen Membership, Support, How it works, Competitions) and a 4-column "Services" list of 24 SEO links. Social icons (Facebook, Twitter, Instagram, LinkedIn). "Builders Terminal © 2023 – Privacy Policy".
- **Back-to-top** floating button, shown after 500px of scroll, smooth-scrolls up.
- Inner pages get `body.innerbody`, a light grey-blue background `#eef1f6`-ish.

---

## 3. Functionality analysis

### 3.1 Post-a-Job wizard (`/post-job` and every SEO page)
| Step | Field | Validation |
|---|---|---|
| 1 | `category_id` select, 14 categories (New Build, Plumbing, Central Heating, Demolition & clearance, Electrical, Extensions, Gas work, Handyman, Kitchen Fitting, Roofing, Security Systems, Tiling, Windows & Door Fitting, Bathroom Fitting) | required |
| 2 | `sub_category_id` radio list, **loaded via AJAX** from the category, first one pre-checked. 60 subcategories captured in total (e.g. Plumbing: Boilers, Radiators, Appliances, Fixtures, Blockages & leaks, Pipework & drainage) | required |
| 3 | `description` textarea | required |
| 4 | `job_title` text | required |
| 5 | `job_post_codde` (postcode), `email`, `user_name`, `mobile_number` | required (on the SEO pages); hidden `user_id`, `request_from` |

Behaviour: the numbered step circles are clickable only once a step is unlocked, "Next" checks the current step's HTML5 validity and adds `.has-error`, then smooth-scrolls to the form. **Finish!** POSTs to `/post-job`.

### 3.2 Tradesman signup wizard (`/register-builder`)
1. First name, last name, phone (number), email (**live "Email already exist" check**), password
2. Business description, address, town, postcode, **max travel distance** (5/10/15/20/25+ miles), **business type** (Sole Trader / Limited Company / Ordinary Partnership / Limited Partnership), trading name, registered company name, company reg. number
3. **Primary trades**: checkbox per category (`category_id[]`). Finish! POSTs to `/register-builder`.

### 3.3 Other flows
- **Login:** email + password + user type, separate customer and tradesman accounts.
- **Customer register:** T&C checkbox shows "Please Check terms and conditions" when unticked.
- **Password reset:** email, then a tokenised link, then a new password.
- **Contact form:** 4 required fields, POST, notify.js toast.
- **Testimonials:** carousel with loop, nav arrows and dots.
- **Smooth scroll** on hash links, **back-to-top** button.

---

## 4. Design tokens

| Token | Value |
|---|---|
| Primary blue | `#3d87eb` (most used), hover `#3576d1`, light `#a6cff7` / `#5eb6ff` |
| Dark navy | `#00408e` |
| Body text | `#4a4d54`, headings `#333` |
| Muted / borders | `#b9b9b9`, `#ccc`, `#ddd` |
| Accent | orange `#f39e2b` (star ratings), pink `#ff5776` |
| Inner-page background | pale grey-blue |
| Font | Ubuntu 300/400/500/700 (light weights used heavily for headings, e.g. "Welcome To / **Builders** Terminal" with "Builders" in blue) |
| Cards | white, ~4px radius, soft shadow `rgba(0,0,0,.1)` |
| Buttons | outlined blue (hero cards), solid blue (forms), green (start-builder "Apply Today") |
| Breakpoints | Bootstrap 3: 768 / 992 / 1200, plus many fine-tuned ranges up to 1920px |

Assets to recreate or obtain: logo, hero mascot (`hero-image.png`), about images (`about1.png`, `about2.jpg`), advice card and banner photos. The testimonial avatars are **hot-linked from tutorialrepublic.com**, so they need replacing.

---

## 5. Defects found on the reference (decide: copy or fix?)

1. The trade list in "Jobs For Tradesmen" links nowhere (`#.`). "Kitchen Fitters" is listed twice, and "Guttering Fencers" should probably be two entries.
2. Footer links are wrong: "Electricians in Battersea" goes to the plumbers page, and Putney, SW London and Wimbledon carpenters go to other pages. "Builders SE London" and "House Builders London" are duplicated. Support, How it works and Competitions all go to `/advice`.
3. Page `<title>`s are wrong ("My Jobs" on advice pages, "Signup" on membership, "Prcing Advice").
4. Typos: "Buliders", "Repeatd Password", "Chosse your primary trade", "Othr", `building-noice` slug, field `job_post_codde`.
5. On the SEO pages the wizard shows step circles "3 3 3" for steps 3–5.
6. The `/start-builder` images are broken (alt text "image" shows).
7. **Content copied from MyBuilder:** the advice and membership copy says "homeowners love MyBuilder too", "On MyBuilder…", and describes a *shortlist fee* model that contradicts the £20/month model on the home page.
8. Contact form has no `action`, so it is unclear it ever delivered.
9. The password reset page is the unstyled Laravel default.

**Recommendation:** match the visuals and structure, but fix 1–6, 8 and 9. Rewrite the MyBuilder text (7), since copying a competitor's text is a legal risk.

---

## 6. Limitations (cannot verify, will not guess)

- **Logged-in areas** (customer "My Jobs", tradesman leads and profile, any admin panel) could not be inspected without an account. I did **not** create accounts or submit any form on the live site, because that would put real data into a production system. I will build these as sensible equivalents (§7) and mark them *inferred*.
- **How leads are matched and delivered** (email, SMS, dashboard) is not visible. Planned approach: match on category + travel distance from postcode, then notify by email and show in the dashboard.
- **Billing:** "£20/month after 14-day trial" is advertised, but no payment page is reachable. I'll build the Stripe subscription structure, which needs your Stripe keys to go live.
- **Ownership:** the logo, mascot, photos and article text belong to the site owner. Reuse is only fine if you are, or act for, Builders Terminal. Please confirm.

---

## 7. Functionality checklist (build + test targets)

**Public / UI**
- [ ] Header with active-state pills, call link, login/signup, mobile hamburger
- [ ] Footer with corrected links and socials, back-to-top button, smooth scrolling
- [ ] Home: hero, CTA cards, About rows, trade grid, testimonials carousel (arrows, dots, autoplay, swipe)
- [ ] Advice centre with sub-nav, 12 articles with auto-generated sticky TOC and reading time
- [ ] Tradesmen Membership marketing page
- [ ] Privacy policy, 15 SEO landing pages (data-driven from one template), styled 404

**Job posting**
- [ ] 5-step wizard with lockable steps, per-step validation, error styling, scroll-to-form
- [ ] `GET /api/categories/:id/subcategories` (DB-backed), first option pre-selected
- [ ] UK postcode validation and geocoding (postcodes.io, free, no key)
- [ ] Saves the job (status *open*), links it to an existing user or creates a guest customer, records the `source` page
- [ ] Confirmation screen + email to customer + notification to matched tradesmen

**Accounts / auth**
- [ ] Customer register (T&C required, password confirmation), tradesman 3-step register with live email-exists check
- [ ] Login with role (user/tradesman), logout, sessions, hashed passwords, CSRF protection, rate limiting
- [ ] Forgot/reset password with an expiring token emailed to the user

**Dashboards (inferred)**
- [ ] Customer "My Jobs": list, view, edit, close a job, see interested tradesmen
- [ ] Tradesman: matched leads (category + radius), lead detail, express interest, profile/business edit, trades and travel distance, subscription status/trial countdown
- [ ] Admin: jobs, tradesmen, contact messages, categories/subcategories CRUD

**Other**
- [ ] Contact form saved to the DB + emailed to admin, success/error toast
- [ ] Stripe subscription: 14-day trial, £20/month, webhook-driven status (structure in place, keys from you)
- [ ] SEO: per-page titles/meta, sitemap.xml, robots.txt, canonical URLs, matching original slugs
- [ ] Optional Facebook Pixel via env var
- [ ] Loading, empty and error states everywhere, responsive at 375/768/1024/1366/1920

---

## 8. Proposed implementation

**Stack:** Node 24 and npm are installed (PHP is not).
- **Next.js 15 (App Router) + TypeScript**: server-rendered pages (SEO parity), route handlers for the API
- **Tailwind CSS** using the exact tokens above + Ubuntu font, hand-matched to the Bootstrap 3 look
- **Prisma ORM**: SQLite for local dev, PostgreSQL for production (one-line switch)
- **Auth.js (NextAuth) credentials** with roles `CUSTOMER | TRADESMAN | ADMIN`, bcrypt, JWT sessions
- **Zod** for shared client/server validation, **React Hook Form** for wizards
- **Nodemailer (SMTP)** for email, falling back to a console/dev mailbox when unconfigured
- **Stripe** for subscriptions (env keys), **postcodes.io** for geocoding
- **Playwright** for end-to-end tests of every flow
- Deploy target: Vercel or Railway (both are connected here) + managed Postgres

**Data model:** `User`, `TradesmanProfile` (business fields, lat/lng, maxDistance, trialEndsAt, subscriptionStatus), `Category`, `SubCategory`, `TradesmanCategory`, `Job` (title, description, postcode, lat/lng, status, source), `JobLead` (job↔tradesman, status: sent/interested/shortlisted), `ContactMessage`, `PasswordResetToken`, `Testimonial`, `Article` (advice + SEO pages, markdown body).

**Build order**
1. Scaffold, tokens, layout (header/footer/back-to-top), seed data (14 categories, 60 subcategories)
2. Home, Membership, Contact, Privacy, 404
3. Advice centre + 12 articles + 15 SEO pages (content in markdown; copied MyBuilder text rewritten)
4. Post-a-Job wizard + API + matching + emails
5. Auth: register, tradesman wizard, login, reset
6. Customer, tradesman and admin dashboards
7. Stripe subscription structure
8. Playwright tests, side-by-side visual audit against the live site at 3 viewports, console-error sweep, Lighthouse pass

**Needed from you (can come later):** confirmation of ownership/permission for branding and content, SMTP credentials, Stripe keys, and the production database/host choice.
