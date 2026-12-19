# Deploying Builders Terminal on GoHighLevel

On GoHighLevel (GHL), **this repo provides only the front end**: page design, navigation, content, the mobile menu, the testimonials carousel and back-to-top. **GHL handles all the functionality**: forms, surveys, calendars, contacts, automations, logins and payments.

The ready-to-paste files are in [`ghl-export/`](ghl-export). To rebuild them after editing content or styles:

```powershell
npm run build:ghl
```

```powershell
npm run preview:ghl
```

The preview runs at http://localhost:4000.

## Easiest option: the whole website in one file

**`ghl-export/builders-terminal-full-site.html`** contains all 38 pages, the header, the footer, the styles, the script and the settings.

- **In GHL:** create one page (your home page), add a full-width section with a **Custom JS/HTML** element, and paste in the whole file. Every menu item, button and link then works inside that one page. Addresses look like `yoursite.com/#/post-job`, and the browser's back button works too.
- **Anywhere else:** double-click it to open in a browser, or upload it to any web host.
- **Settings:** fill in your GHL IDs (and optional image links) in the `window.BT_GHL` block near the top of the file. You don't need the separate head code with this option.
- **Trade-off:** search engines see it as one page, so the 38 pages lose their own Google titles. For full SEO, use the one-file-per-page setup below.

## One page per file (best for SEO)

| File | Where it goes in GHL |
| --- | --- |
| `ghl-export/pages/*.html` | One per page, pasted into a **Custom JS/HTML** element. Each file is self-contained: design, fonts and script are included, so one paste is enough for the page to look right. |
| `ghl-export/head-code.html` | **Sites → Websites → your site → Settings → Tracking code (Head)**, once. It only holds your GHL IDs (forms, surveys, calendar, login links). |
| `ghl-export/pages.md` | List of the 38 pages to create: path, file, SEO title and description |
| `ghl-export/survey-options.md` | Every dropdown and choice for the GHL surveys |

## 1. Build the forms, surveys and calendar in GHL

| What | GHL type | Fields | Used on |
| --- | --- | --- | --- |
| **Post a Job** | Survey (multi-step) | Slide 1: Category (dropdown, **query key `job_category`**). Slide 2: Type of service (one slide per category, using conditional logic). Slide 3: Job description. Slide 4: Headline. Slide 5: Postcode, Email, Name, Mobile. Add a hidden field with **query key `job_source_page`**. | `/post-job` and all 15 area pages |
| **Tradesman sign-up** | Survey | Slide 1: First name, Last name, Phone, Email. Slide 2: About your business, Address, Town, Postcode, Max travel distance, Business type, Trading name, Company name and number. Slide 3: Trades (checkboxes). | `/register-builder` |
| **Contact** | Form | Name, Email, Phone, Message | `/contact-us` |
| **Book a call** | Calendar | Your choice | `/contact-us` |

The option lists are in `ghl-export/survey-options.md`.

**Pre-filling:** the pages pass their URL query string to the embedded survey. Area pages send the right `job_category` (for example `Plumbing`) and a `job_source_page` (for example `plumbers-in-balham`). The trade links on the home page, Hiring Advice and Pricing Guides send `?job_category=…`. GHL fills these in automatically when the field's **query key** matches, and the value must match a dropdown option **exactly** (for example `Central heating`, `Windows and door fitting`).

## 2. Paste the head code and add your IDs

1. Open `ghl-export/head-code.html`, copy it all, and paste it into the website's **Tracking code (Head)**. It's short: just your settings.
2. Fill in `window.BT_GHL` in what you pasted:

```js
window.BT_GHL = {
  postJobSurvey:   "abc123...",  // the ID in .../widget/survey/<ID>
  tradesmanSurvey: "def456...",
  contactForm:     "ghi789...",  // the ID in .../widget/form/<ID>
  bookingCalendar: "jkl012...",  // the ID in .../widget/booking/<ID>
  loginUrl:          "https://...", // customers' GHL sign-in page (Client Portal / Memberships)
  tradesmanLoginUrl: "https://...", // tradesmen's sign-in page (empty = use loginUrl)
  signupForm:        "mno345...",   // the ID in .../widget/form/<ID> for the Member Sign Up form
  signupUrl:         "https://..."  // optional: portal sign-up page, shown as a button
};
```

Pages look right without this step. They just show "not connected yet" where the forms go until the IDs are set.

You'll find each ID in the GHL **Embed** code for that form, survey or calendar. Any embed you leave empty shows a "not connected yet" box.

### Sign in and sign up

The header always shows **Login | Sign up**, and both open their own pages (`/login` and `/register`), as on the original site.

- **Login page:** the visitor picks **User** or **Tradesman** and presses Login. That takes them to `loginUrl` or `tradesmanLoginUrl`, which is your GHL Client Portal or Membership sign-in page. Email and password are entered there, because GHL checks them; a plain web page can't. Until a link is set, the button explains that sign-in isn't connected yet.
- **Sign up page:** shows your GHL sign-up form (`signupForm`), which creates the contact in GHL. Add a workflow to send them a portal invite, or set `signupUrl` to show a "Create your account" button. With `signupUrl` and no form, just the button shows. Tradesmen are pointed to the tradesman sign-up survey.

## 3. Create the pages

For each row in `ghl-export/pages.md`:

1. Add a page with that **path**. Keep the paths: internal links and the old site's URLs depend on them. The home page uses `pages/home.html`.
2. Start from a **blank** page. The export has its own header and footer, so remove GHL's default ones.
3. Add a **full-width section** with no padding, one row and one column. Then add a **Custom JS/HTML** element and paste in **the whole** page file, from the first `<!--` line to the closing `</script>`. The styles at the top and the script at the bottom are part of it. Save, then check the page with **Preview** or on the live URL. The editor canvas may not run scripts, so the mobile menu and carousel only work in preview or live.
4. In the page's SEO settings, enter the title and description from `pages.md`.

## 4. Link the pages together

Every menu, button and footer link points to a page path such as `/post-job` or `/advice`. They work as soon as two things are true:

1. **Each GHL page has the right path.** In GHL, open each page's settings and set its **path** (URL slug) to the one in `pages.md`, for example `post-job`, `advice` or `plumbers-in-balham`. The home page should be the website's home page.
2. **You test on the live domain.** Inside the GHL editor and builder Preview, the address is GHL's own (`app.gohighlevel.com/...`), so links can't find your pages there. Check them on your published site instead (Sites → Websites → Domain).

If GHL won't let you use a path, or you named a page differently, add it to `paths` in the head code. Our name goes on the left, your GHL path on the right:

```js
paths: {
  "/":         "/home",
  "/post-job": "/post-a-job"
}
```

If your site lives in a sub-folder, or you want links to always use the full address, set `siteUrl`, for example `siteUrl: "https://www.buildersterminal.co.uk"`. All internal links then become full links to that site. This also lets you click through from GHL's Preview.

The menu highlight for the current page follows these settings too.

## 5. Replace the old app logic with GHL

| Feature in the Next.js app | GHL equivalent |
| --- | --- |
| Job posting and storage | Survey submission → contact + **opportunity** in a "Jobs" pipeline |
| Matching jobs to tradesmen | **Workflow**: survey submitted → tag the job by category → notify contacts tagged with that trade (and area) by email or SMS |
| Tradesman accounts, 14-day trial, £20/month | **Payments → Products** (a recurring £20/month price with a 14-day trial), plus a Memberships or Client Portal login |
| Customer and tradesman dashboards, login | **Client Portal / Memberships** (set `loginUrl`, `tradesmanLoginUrl`, `signupForm` / `signupUrl`) |
| Contact messages | Form submission → contact, with an internal notification workflow |
| Emails | Workflow emails and SMS |

## Images

The pictures are built into the code: the builder mascot, the laptop and bricklayer scenes, and the logo as styled text. Nothing loads from another site, so nothing can go missing. (The original site's images no longer exist, because `buildersterminal.co.uk` is now a parking page.)

To use your own logo and photos, upload them to **GHL → Media**, copy each file's link, and paste the links into `images` in the settings:

```js
images: {
  logo:           "https://…/logo.png",
  hero:           "https://…/builder.png",
  aboutCustomers: "https://…/laptop.jpg",
  aboutTradesmen: "https://…/bricklayer.jpg"
}
```

Leave any of them empty to keep the built-in drawing. If a link ever fails to load, the drawing comes back automatically.

## Notes

- All CSS is scoped under `.bt` with `bt-` class names, so it won't affect GHL's own builder styles.
- The head code includes the Ubuntu font from Google Fonts.
- If a page's header doesn't stay fixed when you scroll, check that the GHL section doesn't have "overflow: hidden".
- Have a solicitor review the privacy policy and terms. They've been adjusted to say GHL handles accounts and payments.
- The full Next.js app (database, auth, dashboards) is still in `src/`, in case you ever want to self-host instead.
