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
  PostJobPage, PricingAdvicePage, RegisterBuilderPage, StartBuilderPage,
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
   Leave a value empty and the page shows a "not connected yet" notice instead. */
window.BT_GHL = {
  postJobSurvey:   "",  // Sites > Surveys: the "Post a Job" survey (post-job page + all area pages)
  tradesmanSurvey: "",  // Sites > Surveys: the tradesman sign-up survey (register-builder page)
  contactForm:     "",  // Sites > Forms: the contact form (contact-us page)
  bookingCalendar: "",  // Calendars: the "Book a call" calendar (contact-us page)
  loginUrl:        "",  // e.g. your GHL client portal / membership login URL (header "Login" link)
  signupUrl:       "",  // e.g. your client portal sign-up URL (header "Sign up" link)

  /* Page links. Leave both as they are if your GHL page paths match pages.md exactly
     and the site is on its own domain. */
  siteUrl: "",          // your live site, e.g. "https://www.buildersterminal.co.uk"
  paths: {
    // Only list pages whose GHL path is different, e.g.
    // "/":         "/home",
    // "/post-job": "/post-a-job",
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

console.log(`Built ${n} pages into ${out}`);
