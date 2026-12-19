// Builds the GoHighLevel export:  npm run build:ghl
//
// ghl-export/
//   head-code.html        paste once into GHL: Website settings > Head tracking code
//   pages/<page>.html     paste each into a full-width Custom HTML/JS element on the GHL page
//   pages.md              list of pages to create in GHL (path, title, description)
//   preview/              full HTML files for checking locally (npm run preview:ghl)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import * as React from "react";
import type { ReactElement } from "react";

// Files shared with the Next.js app (src/components) compile with the classic JSX runtime here.
(globalThis as unknown as { React: typeof React }).React = React;
import { ADVICE } from "@/content/advice";
import { AREA_PAGES } from "@/content/areas";
import { PRIVACY, TERMS } from "@/content/legal";
import { BUSINESS_TYPES, CATEGORIES, TRAVEL_DISTANCES } from "@/data/categories";
import {
  AdviceHubPage, AreaLandingPage, ArticlePage, ContactPage, HiringAdvicePage, HomePage, HowItWorksPage, LegalPage,
  LoginPage, PostJobPage, PricingAdvicePage, RegisterBuilderPage, RegisterPage, StartBuilderPage,
} from "./templates";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "ghl-export");
const css = readFileSync(join(here, "assets", "bt.css"), "utf8");
const js = readFileSync(join(here, "assets", "bt.js"), "utf8");

// Legal text adjusted for the GHL setup, where GHL (not this site) handles accounts and payments.
const ghlPrivacy = PRIVACY
  .replace(
    "- Tradespeople matched to your job. They see your contact details only after you shortlist them.",
    "- Tradespeople matched to your job, so they can contact you about it.",
  )
  .replace("- **Technical data:** a login cookie that keeps you signed in.", "- **Technical data:** cookies set by our website and CRM platform.")
  .replace("We use a strictly necessary cookie to keep you signed in.", "We use strictly necessary cookies to run the website and our forms.")
  .replace("- Service providers who host the site, send email and process payments for us.", "- Service providers who host the site and our CRM, send messages and process payments for us.");
const ghlTerms = TERMS;

type Entry = { path: string; file: string; title: string; description: string; el: ReactElement };

const pages: Entry[] = [
  { path: "/", file: "home", title: "Builders Terminal | Home", description: "Post a job for free and we'll find local tradesmen for you. Builders, plumbers, electricians, roofers and more across London.", el: <HomePage /> },
  { path: "/post-job", file: "post-job", title: "Post a Job | Builders Terminal", description: "Post your job for free and we'll find local tradesmen for you.", el: <PostJobPage /> },
  { path: "/start-builder", file: "start-builder", title: "Tradesmen Membership | Builders Terminal", description: "Get local leads in the area you choose. Free for 14 days, then £20/month for unlimited enquiries.", el: <StartBuilderPage /> },
  { path: "/register-builder", file: "register-builder", title: "Tradesman Sign Up | Builders Terminal", description: "Join Builders Terminal as a tradesman. Free for 14 days, then £20/month.", el: <RegisterBuilderPage /> },
  { path: "/contact-us", file: "contact-us", title: "Contact Us | Builders Terminal", description: "Get in touch with Builders Terminal. Call +44 7779 991313, send a message or book a call.", el: <ContactPage /> },
  { path: "/login", file: "login", title: "Login | Builders Terminal", description: "Sign in to your Builders Terminal account.", el: <LoginPage /> },
  { path: "/register", file: "register", title: "Sign Up | Builders Terminal", description: "Create your free Builders Terminal account.", el: <RegisterPage /> },
  { path: "/how-it-works", file: "how-it-works", title: "How it works | Builders Terminal", description: "How Builders Terminal connects homeowners with local tradesmen.", el: <HowItWorksPage /> },
  { path: "/advice", file: "advice", title: "Advice Centre | Builders Terminal", description: "Guides on planning permission, building regulations, hiring tradesmen, pricing, safety and more.", el: <AdviceHubPage /> },
  ...ADVICE.map((a) => ({ path: `/${a.slug}`, file: a.slug, title: `${a.metaTitle} | Builders Terminal`, description: a.description, el: a.slug === "hiring-advice" ? <HiringAdvicePage /> : a.slug === "pricing-advice" ? <PricingAdvicePage /> : <ArticlePage a={a} /> })),
  ...AREA_PAGES.map((p) => ({ path: `/${p.slug}`, file: p.slug, title: `${p.metaTitle} | Builders Terminal`, description: p.description, el: <AreaLandingPage p={p} /> })),
  { path: "/privacy-policy", file: "privacy-policy", title: "Privacy Policy | Builders Terminal", description: "How Builders Terminal collects and uses personal information.", el: <LegalPage title="Privacy Notice" body={ghlPrivacy} /> },
  { path: "/terms", file: "terms", title: "Terms and Conditions | Builders Terminal", description: "Terms for using Builders Terminal.", el: <LegalPage title="Terms and Conditions" body={ghlTerms} /> },
];

const config = `<script>
/* ===== Builders Terminal: GoHighLevel settings =====
   Paste the ID from each GHL embed code (the part after /form/, /survey/ or /booking/).
   Leave a value empty and the page shows a "not connected yet" notice instead
   (the optional "Book a call" box is hidden instead). */
window.BT_GHL = {
  postJobSurvey:   "bhqIVnVdMgjef2iz9EPW",  // Sites > Surveys: the "Post a Job" survey (post-job page + all area pages)
  tradesmanSurvey: "OsGMRCqjtzWS2eUc2Yb3",  // Sites > Surveys: the tradesman sign-up survey (register-builder page)
  contactForm:     "jrO8deWy9IqddNIerJV7",  // Sites > Forms: the contact form (contact-us page)
  bookingCalendar: "",  // Calendars: the "Book a call" calendar (contact-us page). Empty = the box is hidden

  /* Sign in / sign up. Accounts live in GHL (Client Portal or Memberships).
     The site's Login page sends people to these GHL sign-in links. */
  loginUrl:          "https://8a0ygvwv4oleixgg9zps.app.clientclub.net/",  // sign-in link for customers ("User"), e.g. your client portal login URL
  tradesmanLoginUrl: "",  // sign-in link for tradesmen (leave empty to use loginUrl for both)
  signupForm:        "Ew0LKntMBPJO6r1JrpN8",  // Sites > Forms: the "Member Sign Up" form (sign-up page)
  signupUrl:         "",  // optional: client portal sign-up link, shown as a "Create your account" button

  /* Page links. Leave both as they are if your GHL page paths match pages.md exactly
     and the site is on its own domain. */
  siteUrl: "",          // your live site, e.g. "https://www.buildersterminal.co.uk"
  paths: {
    // Only list pages whose GHL path is different, e.g.
    // "/":         "/home",
    // "/post-job": "/post-a-job",
  },

  /* Pictures. Built-in drawings are used until you paste links to your own images
     (upload them in GHL > Media, then copy each file's URL). */
  images: {
    logo:           "",  // your logo (shown at about 230 x 32)
    hero:           "https://files.leadconnectorhq.com/file/6b1e9ccabf534504bc155738/hero-builder.png",  // home page main picture
    aboutCustomers: "",  // home page: "Customers Post a Job for Free"
    aboutTradesmen: ""   // home page + membership page: tradesman photo
  }
};
</script>`;

const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Ubuntu:wght@300;400;500;700&display=swap" rel="stylesheet">`;

// Head code now only carries the settings, so it's short and the pages still look
// right even if it's missing (the forms just show "not connected yet").
const headCode = `<!-- Builders Terminal: paste into GHL > Sites > Website > Settings > Tracking code (Head) -->
${config}
`;

/** Each page snippet carries its own fonts, CSS and script, so one paste is enough. */
const snippet = (path: string, body: string) => `<!-- Builders Terminal ${path}: paste ALL of this into one Custom JS/HTML (Code) element -->
${fonts}
<style>
${css}
</style>
${body}
<script>
${js}
</script>
`;

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "pages"), { recursive: true });
mkdirSync(join(out, "preview"), { recursive: true });
writeFileSync(join(out, "head-code.html"), headCode);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rows: string[] = [];
let n = 0;
for (const p of pages) {
  const body = renderToStaticMarkup(p.el);
  const page = snippet(p.path, body);
  writeFileSync(join(out, "pages", `${p.file}.html`), page);
  // Preview = exactly what GHL gets: head code in <head>, the page snippet in <body>.
  const doc = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}">
<style>html,body{margin:0;padding:0}html{scroll-behavior:smooth}</style>
${headCode}</head><body>${page}</body></html>`;
  writeFileSync(join(out, "preview", `${p.file === "home" ? "index" : p.file}.html`), doc);
  rows.push(`| \`${p.path}\` | \`pages/${p.file}.html\` | ${p.title} | ${p.description} |`);
  n++;
}

writeFileSync(
  join(out, "pages.md"),
  `# Pages to create in GoHighLevel

Create one page per row in your GHL website, with the **path** shown (keep the paths so internal links and old URLs work).
In each page's SEO settings, set the title and description below.

| Path | File to paste | SEO title | SEO description |
| --- | --- | --- | --- |
${rows.join("\n")}
`,
);

// Option lists for the GHL "Post a Job" survey, matching the original wizard.
const surveyOptions = CATEGORIES.map(
  (c) => `### ${c.name}\n\n${c.subs.map((s) => `- **${s.name}**: ${s.description}`).join("\n")}`,
).join("\n\n");
writeFileSync(
  join(out, "survey-options.md"),
  `# Post a Job survey: options

**Category** dropdown (query key \`category\`), in this order:

${CATEGORIES.map((c) => `1. ${c.name}`).join("\n")}

**Type of service**: one slide per category, shown by conditional logic on the Category answer:

${surveyOptions}

**Tradesman sign-up survey**: trades checkbox list = the same categories. Travel distance options: ${TRAVEL_DISTANCES.map((m) => (m === 25 ? "25+ miles" : `${m} miles`)).join(", ")}. Business type options: ${BUSINESS_TYPES.map((b) => b.label).join(", ")}.
`,
);

/* ---------- The whole website in ONE file ----------
   Every page becomes a <section data-bt-route="/path"> inside one shared header/footer,
   and links switch pages with "#/path" addresses. Works pasted into a single GHL page,
   opened straight from disk, or hosted anywhere. */
function slice(html: string, start: string, end: string, fromEnd = false) {
  const a = html.indexOf(start);
  const b = fromEnd ? html.lastIndexOf(end) : html.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(`Couldn't find ${start}…${end}`);
  return html.slice(a, b + end.length);
}
const chrome = renderToStaticMarkup(<PostJobPage />); // an inner page: plain header, no home styling
const header = slice(chrome, "<header", "</header>");
const footerAndTop = chrome.slice(chrome.indexOf("<footer"), chrome.lastIndexOf("</div>"));

const sections = pages.map((p) => {
  let main = slice(renderToStaticMarkup(p.el), "<main>", "</main>", true).slice(6, -7);
  // Keep in-page anchors unique per page (several articles share headings like "introduction").
  main = main
    .replace(/ id="([^"]+)"/g, ` id="${p.file}--$1"`)
    .replace(/href="#(?!\/)([^"]+)"/g, `href="#${p.file}--$1"`);
  return `<section data-bt-route="${p.path}" data-bt-title="${esc(p.title)}"${p.path === "/" ? "" : " hidden"}>${main}</section>`;
});
sections.push(
  `<section data-bt-route="/404" data-bt-title="Page not found | Builders Terminal" hidden><div class="bt-page bt-pad"><div class="bt-container bt-center"><h1 class="bt-adv-title">Page not found</h1><p class="bt-adv-sub">Sorry, we couldn't find that page.</p><p class="bt-mt-8"><a href="#/" class="bt-btn-green">Go to the home page</a></p></div></div></section>`,
);

// Internal links: "/post-job" -> "#/post-job" (the in-file page switcher).
const toHash = (html: string) => html.replace(/href="\/(?!\/)/g, 'href="#/');
const siteBody = toHash(
  `<div class="bt bt-home" data-bt-site="">${header.replace('class="bt-header"', 'class="bt-header bt-header-home"')}<main>${sections.join("\n")}</main>${footerAndTop}</div>`,
);

const home = pages[0];
const fullSite = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(home.title)}</title>
<meta name="description" content="${esc(home.description)}">
<!-- =====================================================================
  BUILDERS TERMINAL: THE COMPLETE WEBSITE IN ONE FILE
  - Double-click to open it in a browser, host it anywhere, or paste ALL of
    it into ONE Custom JS/HTML (Code) element on a single GHL page.
  - Every menu item, button and link works inside this file (addresses
    look like  yoursite.com/#/post-job ).
  - Fill in your GHL IDs and image links in the settings just below. You
    don't need the separate head code when you use this file.
===================================================================== -->
${config}
${fonts}
<style>
html { scroll-behavior: smooth; }
body { margin: 0; padding: 0; }
.bt [data-bt-route][hidden] { display: none !important; }
${css}
</style>
</head>
<body>
${siteBody}
<script>
${js}
</script>
</body>
</html>
`;
writeFileSync(join(out, "builders-terminal-full-site.html"), fullSite);
writeFileSync(join(out, "preview", "full-site.html"), fullSite);

console.log(`Built ${n} pages into ${out} (+ builders-terminal-full-site.html, ${Math.round(fullSite.length / 1024)} KB)`);
