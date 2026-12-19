# Phase 1 plan: sign-up, sign-in and accounts

Part of the pay-per-lead marketplace described in [BUSINESS_MODEL.md](BUSINESS_MODEL.md). Phase 1 covers **accounts only**: how homeowners and tradesmen join, sign in and manage their account. Job posting, the lead feed, shortlisting and fees come in Phases 2–4.

---

## 1. Where things live after Phase 1

| Part | Lives at | Built with |
|---|---|---|
| Public website (home, advice, area pages) | `buildersterminal.com` (unchanged) | GHL website |
| **Accounts: sign up, sign in, account areas** | **`app.buildersterminal.com`** (new) | Our Next.js app in this repo |
| Emails, SMS, CRM, pipelines, chat bot | GHL (unchanged) | GHL, fed by the app |
| Card storage and payments | Stripe | Called by the app |

The website's **Login** and **Sign up** buttons send people to `app.buildersterminal.com`. The GHL **Client Portal** stops being the login for customers and tradesmen (see section 8).

---

## 2. What already exists in the app (we build on it)

- **Sessions:** secure sign-in cookies (signed tokens, 30 days) and encrypted passwords.
- **Roles:** customer, tradesman and admin. Each role has its own protected area: `/dashboard`, `/tradesman` and `/admin`.
- **Sign-up and sign-in:**
  - customer sign-up;
  - a 3-step tradesman sign-up (account, then business details, then trades);
  - log in, log out, "forgot password" and reset;
  - a check whether an email is already used;
  - sign-up rate limiting.
- **Postcodes:** postcode lookup, with location saved for matching later.
- **Email:** sending through SMTP.
- **Billing:** Stripe code for a £20/month subscription. **This gets replaced** (section 5).

---

## 3. Homeowner (customer) accounts

### 3.1 How a homeowner gets an account

Like MyBuilder, a homeowner's account is created **when they post their first job**. The job form ends by asking for an email, and a separate sign-up is still available.

1. **Posting a job** (the form itself is built in Phase 2):
   - the last step asks for name, email and phone;
   - if the email is new, the app creates a customer account with no password yet and sends a **"Set your password"** email (a one-time link that expires after 24 hours);
   - if the email already has an account, it asks them to sign in, or sends a magic sign-in link.
2. **"Sign up" button:** first name, last name, email, password, and ticking the terms. A **"Confirm your email"** link is sent.

### 3.2 Email checks
- New accounts get a confirmation link. Until it's confirmed, the user can sign in but sees a banner, and (in later phases) can't shortlist.
- Links are single-use and expire after 24 hours. Only a fingerprint of the link is stored, the same way password-reset tokens already work.

### 3.3 Homeowner account area (`/dashboard`), Phase 1 version
- **My jobs:** the list and the empty state ("You haven't posted any jobs yet"). The full job details come in Phase 2.
- **Account:** name, phone, email (changing it needs re-confirming), password change, and email and SMS preferences.
- **Delete my account:** this asks for confirmation, then removes the personal data and keeps anonymised job records, in line with UK GDPR and our privacy notice.

---

## 4. Tradesman accounts

### 4.1 Sign-up steps (free to join)

| Step | What they give |
|---|---|
| 1. Account | First name, last name, email, mobile, password, accept the tradesman terms |
| 2. Business | Business type (sole trader, limited company or partnership), trading name, company number if limited (checked against Companies House), business postcode, description |
| 3. Trades and area | Trades (main trade first), travel radius (5, 10, 15, 20 or 25+ miles) |
| 4. Checks | ID document upload, public liability insurance (expiry date required), Gas Safe or NICEIC/NAPIT number **if they picked a regulated trade** |
| 5. Payment card | Card saved with Stripe for future shortlist fees. **Nothing is charged at sign-up** |

- They can stop after any step and come back later. Their progress is saved.
- Their status shows at the top of the tradesman area: **"Incomplete" → "Under review" → "Approved"**, or **"Needs changes"** / **"Rejected"**.

### 4.2 Approval (admin)
- The admin area gets an **Applications** list showing each tradesman's details, documents, Companies House result and card status.
- The admin can **Approve**, **Ask for changes** (with a note) or **Reject**, and every action emails the tradesman.
- Only **approved tradesmen with a saved card and valid insurance** will receive leads in Phase 3.
- Insurance expiry is tracked. They get reminders 30 days and 7 days before it runs out, and leads pause when it expires.

### 4.3 Tradesman account area (`/tradesman`), Phase 1 version
- **Status and checklist:** what's left to do before they can get leads.
- **Profile:** description, trades, area and radius, trading details. Customers see this later, so the form warns against including phone numbers or emails.
- **Documents:** upload or replace ID, insurance and certificates, with expiry dates.
- **Payment card:** show the last 4 digits and expiry, and replace the card (through Stripe's secure page). There's an **Invoices** placeholder; shortlist fees and invoices arrive in Phase 4.
- **Account:** password, email, notification settings, close account.

---

## 5. Payments in Phase 1 (card on file only)

- **Saving a card:** at step 5 the app opens Stripe's secure card form in "save card for later" mode. The card is stored by Stripe, and we keep only Stripe's customer reference, the last 4 digits and the expiry date.
- **Nothing is charged in Phase 1.** Shortlist fees, weekly invoices, automatic collection, suspension when an invoice is 15 days overdue, and credits come in Phase 4.
- **Remove the £20/month subscription:**
  - the trial and subscription fields and code in the app;
  - the GHL **"Tradesman Membership"** product, the **payment link**, and the **Approved, Subscribed and Lapsed** workflows (to be replaced, see section 7);
  - the website text, the terms page and the **AI knowledge base**, which all say "£20/month".

  These are switched over **on the day Phase 1 goes live**, not before, so the live site never contradicts itself.

---

## 6. Sign-in and security

- **Sign-in:** email and password, plus "Email me a sign-in link" (a magic link, valid 15 minutes, single use). One login page serves both roles, and each role is sent to its own area.
- **Passwords:** at least 8 characters, encrypted (as now). Sign-in is rate limited, and the account is locked for 15 minutes after 10 failed attempts.
- **Sessions:** 30-day secure cookies, and "Log out of all devices".
- **Cookies:** only the necessary ones, so no consent banner is needed for the app.
- **Admin:** admin accounts are set up by us, with a strong password. Two-step sign-in for admins is recommended later.

---

## 7. How the app talks to GHL

The app sends events to GHL, which keeps doing the emails, SMS, CRM and pipelines you've built.

| Event in the app | What happens in GHL |
|---|---|
| Customer account created | Contact created or updated; tag `customer`; Account Type = Customer |
| Tradesman application started | Contact; tag `tradesman - incomplete` |
| Tradesman application submitted | Opportunity in **Tradesman Applications → New**; tag `tradesman - applied`; you're notified |
| Tradesman approved or rejected (in the app's admin) | Pipeline stage moves; tags swap; GHL sends the approved or rejected email (new wording: no payment link) |
| Insurance expiring | GHL reminder emails |

**How it connects:**
- **App to GHL:** GHL's API, using a **Private Integration token**. You create it in GHL (Settings → Private Integrations) and paste it into the app's server settings yourself. I won't handle the token.
- **GHL to app** (optional, for example admin actions taken in GHL): one inbound webhook with a shared secret.

---

## 8. What happens to the GHL Client Portal

- The **Customer Area community group** and the **Tradesman Area course** are no longer where customers and tradesmen log in. The app is.
- **Options:** keep the community as an optional extra (linked from the app), or retire it. My recommendation is to **retire it** to avoid two logins.
- The 3 people already invited to the community, and the test contact, need tidying up.

---

## 9. Hosting and set-up

**Why it can't be hosted on GHL:** GHL website pages can only run code in the visitor's browser. There's no server and no database, and no safe place for secret keys. The marketplace needs all three:
- to check passwords;
- to hide a homeowner's contact details until they shortlist;
- to charge a saved card per lead;
- to store documents privately.

Code running in the browser can be read and changed by anyone, so these can't be done safely there. GHL keeps the public website, emails, SMS and CRM. The app runs on a small separate host, styled to look exactly like the website, and visitors move between them through the Login and Sign up buttons.

| Item | Recommendation |
|---|---|
| App hosting | **Railway** or **Vercel** (both connected in this session). Recommended: **Railway**, because it runs the app and its database in one place. |
| Database | **Postgres** (replacing the local SQLite file) |
| File storage (ID and insurance documents) | A private storage bucket, where files are only viewable by the admin and the owner |
| Email from the app | Through GHL (so it uses your sending domain), or SMTP. **The `mg.buildersterminal.com` domain still needs verifying**, or emails may land in spam |
| Domain | `app.buildersterminal.com`, which needs a DNS record at GoDaddy that **you add** |
| Stripe | The existing account. The app uses **test mode** until go-live |
| Secrets | Stripe keys, the GHL token and the session secret are set in the host's settings, **by you**. I won't type keys |

**Costs to expect** (paid by you, prices vary): hosting and database roughly £5–£20 a month to start; Stripe card fees later, on charges only.

---

## 10. Build order (Phase 1)

1. Move the database to Postgres; add the new fields (email confirmed, tradesman status, documents, Stripe card reference); remove the subscription fields.
2. Customer: email confirmation, "set your password" link, magic sign-in link, account settings, delete account.
3. Tradesman: 5-step sign-up (adding checks and card steps), save and resume, status checklist, profile, documents, card page.
4. Admin: applications list; approve, ask for changes, reject; document viewer.
5. Stripe card-on-file (test mode).
6. GHL link: contact, tag and opportunity updates; new approved and rejected email wording.
7. Website: Login and Sign up buttons point to the app; text and terms change from "£20/month" to "free to join, pay per lead". Knowledge base updated.
8. Testing: automated tests for sign-up, sign-in, reset and permissions; a full manual run as customer, tradesman and admin in test mode.
9. Go live: deploy, connect the domain, switch Stripe to live, retire the old subscription workflows and payment link.

---

## 11. Decisions I need from you

1. **Hosting:** Railway (recommended) or Vercel.
2. **Compulsory checks before leads:** ID, insurance, plus Gas Safe or NICEIC/NAPIT for regulated trades (recommended). Anything else, such as a DBS check?
3. **The GHL Client Portal:** retire it (recommended) or keep the community as an extra.
4. **App emails:** send through GHL (recommended, keeps everything in one place) or SMTP.
5. **Admins:** who needs admin logins (names and emails).

Fee levels, the shortlist limit and the guarantee are only needed from Phase 3–4, so they can wait.
