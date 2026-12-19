// Static page templates for the GoHighLevel export. They're rendered to plain HTML by
// ghl/build.tsx and only use classes from ghl/assets/bt.css (all prefixed bt-).
import type { ReactNode } from "react";
import {
  AppWindow, Bath, BookOpen, Building2, ChevronLeft, ChevronRight, ChevronUp, CircleChevronRight, CookingPot,
  CornerDownRight, Droplets, Flame, Grid3x3, Hammer, HardHat, Home, House, LogIn, Menu, MousePointerClick, Phone,
  PhoneCall, PoundSterling, Rocket, ShieldCheck, Star, Thermometer, UserPlus, Users, Wrench, X, Zap,
  type LucideIcon,
} from "lucide-react";
import { ADVICE_BY_SLUG } from "@/content/advice";
import type { AdviceArticle, AreaPage } from "@/content/types";
import { CATEGORIES } from "@/data/categories";
import { renderMarkdown } from "@/lib/markdown";
import AdviceIcon from "@/components/advice/AdviceIcon";
import { readFileSync } from "node:fs";
import { LaptopScene, TradesmanScene } from "@/components/illustrations";

/** Home page hero picture: the cartoon builder behind a brick wall (ghl/assets/hero-builder.webp,
 *  transparent background). It's built into the page, so it needs no upload; BT_GHL.images.hero
 *  still replaces it with your own picture if you set it. */
const HERO_IMG = `data:image/webp;base64,${readFileSync(new URL("./assets/hero-builder.webp", import.meta.url)).toString("base64")}`;

const PHONE = "+44 7779 991313";
const TEL = "tel:+447779991313";

/** Pictures are built into the page (our own drawings), so nothing breaks if another site
 *  goes away. To use real photos, upload them to GHL > Media and paste their links into
 *  BT_GHL.images (logo, hero, aboutCustomers, aboutTradesmen) in the settings. */
function Art({ name, alt, className = "", children }: { name: string; alt: string; className?: string; children: ReactNode }) {
  return (
    <span className={`bt-art ${className}`} data-bt-img={name} data-bt-alt={alt}>
      {children}
    </span>
  );
}

/** Painting & decorating has its own option in the GHL survey (the website files it under Handyman). */
const PAINTING = 16;

/** "Jobs For Tradesmen" list, in the same order as the original site. Links pre-select the category in the Post a Job survey. */
const HOME_TRADES: [string, number][] = [
  ["Building Work", 3], ["Bathroom Fitters", 15], ["Bricklayers", 3], ["Carpenters", 9], ["Carpet Fitters", 9],
  ["Chimney", 11], ["Conservatory Installers", 7], ["Conversion", 7], ["Damp Proofing", 3], ["Demolition Contractors", 5],
  ["Driveway Pavers", 3], ["Electricians", 6], ["Extension Builders", 7], ["Fascias", 11], ["Kitchen Fitters", 10],
  ["Soffits", 11], ["Guttering Fencers", 11], ["Flooring Fitters", 9], ["Gas Engineers", 8], ["Groundworkers", 3],
  ["Handymen", 9], ["Heating Engineers", 4], ["Insulation Installers", 3], ["Kitchen Fitters", 10], ["Landscape Gardeners", 9],
  ["Locksmiths", 12], ["Loft Conversion", 7], ["New Home Builders", 3], ["Painters & Decorators", PAINTING], ["Plasterers", 3],
  ["Plumbers", 2], ["Restoration & Refurbish", 3], ["Roofers", 11], ["Security System Installers", 12], ["Stonemasons", 3],
  ["Tilers", 13], ["Tree Surgeons", 9], ["Window Fitters", 14],
];

/** Footer "Services" links, with the original labels, in 3 columns of 8. */
const FOOTER_SERVICES: [string, string][] = [
  ["Builders in London", "builders-in-london"], ["Building Contractors South London", "building-contractors-south-london"],
  ["Building Contractors South West London", "building-contractors-south-london"], ["Builders South East London", "builders-in-london"],
  ["Builders South West London", "builders-in-london"], ["House Builders London", "house-builders-london"],
  ["Carpenters South East London", "carpenters-in-south-east-london"], ["Carpenters South West London", "carpenters-in-south-east-london"],
  ["Electricians South East London", "electricians-in-south-east-london"], ["Electricians in Wimbledon", "electricians-in-wimbledon"],
  ["Electricians in Battersea", "electricians-in-south-east-london"], ["Builders South East London", "builders-in-london"],
  ["House Builders London", "house-builders-london"], ["Electricians in Putney", "electricians-in-wimbledon"],
  ["Carpenters in Wimbledon", "carpenters-in-south-east-london"], ["Handyman South East London", "handyman-in-south-east-london"],
  ["Plumbers South East London", "plumbers-in-south-east-london"], ["Plumbers in Wimbledon", "plumbers-in-wimbledon"],
  ["Plumbers in Battersea", "plumbers-in-battersea"], ["Plumbers in Balham", "plumbers-in-balham"],
  ["Plumbers in Tooting", "plumbers-in-tooting"], ["Plumbers in Surbiton", "plumbers-in-surbiton"],
  ["Roofers in London", "roofers-in-london"], ["Damp Proofing London", "damp-proofing-london"],
];

const NAV = [
  { href: "/", label: "Home", match: "/" },
  { href: "/advice", label: "Advice", match: "/advice*|*-advice|/how-it-works" },
  { href: "/post-job", label: "Post a Job", match: "/post-job" },
  { href: "/start-builder", label: "Tradesmen Membership", match: "/start-builder|/register-builder" },
  { href: "/contact-us", label: "Contact Us", match: "/contact-us" },
];

// Same order as the original carousel (3 slides of 2; the third repeats the first).
const MARTIN = { name: "Martin Dodd", stars: 4, quote: "I found Builders Terminal a very useful aid. It showed me all the traders in my area capable of doing the work required. I then received quotes and decided which one I wanted. Easy!" };
const PENELOPE = { name: "Penelope Sawell", stars: 4, quote: "Thanks to Builders Terminal as I rent a flat out and know no local, reliable tradesmen. I put my issue in and within a day I had 2 people to choose from to look at the damp in my flat. Probably this is my first port of call." };
const TESTIMONIALS = [
  MARTIN,
  PENELOPE,
  { name: "Kay Macdonald", stars: 4, quote: "Builders Terminal put me in contact with a range of builders in south east London who were interested in my job, therefore they didn’t mess us around when it came to giving competitive price quotes. Highly recommend!" },
  { name: "Lynda Shaw", stars: 4, quote: "Used Builders Terminal for quotes and to find tradesman, happy with work done and price I chose to accept. Any queries or problems will receive their prompt and helpful support within 24 hours." },
  MARTIN,
  PENELOPE,
];

/* The values sent as ?job_category=… (the survey question's query key) must match the Post a Job survey's dropdown options
   exactly (see GHL_FORMS_AND_SURVEYS.md, "The 15 trades"), or GHL won't pre-select them. */
const GHL_TRADE: Record<number, string> = {
  3: "New build and general building",
  2: "Plumbing",
  4: "Central heating",
  5: "Demolition and clearance",
  6: "Electrical",
  7: "Extensions",
  8: "Gas work",
  9: "Handyman",
  10: "Kitchen fitting",
  11: "Roofing",
  12: "Security systems",
  13: "Tiling",
  14: "Windows and door fitting",
  15: "Bathroom fitting",
  [PAINTING]: "Painting and decorating",
};

const catName = (id: number) => GHL_TRADE[id] ?? CATEGORIES.find((c) => c.id === id)?.name ?? "";

/* ---------- shared layout ---------- */

function Header({ home = false }: { home?: boolean }) {
  return (
    <header className={`bt-header${home ? " bt-header-home" : ""}`}>
      <div className="bt-container bt-header-row">
        <a href="/" className="bt-logo" aria-label="Builders Terminal home">
          <Art name="logo" alt="Builders Terminal" className="bt-logo-art"><span className="bt-logo-text">Builders<span>Terminal</span></span></Art>
        </a>
        <div className="bt-desktop-nav">
          <a href={TEL} className="bt-call">Call Us <Phone size={14} /> {PHONE}</a>
          <nav aria-label="Main" className="bt-nav">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="bt-nav-link" data-bt-match={n.match}>
                {n.label}
                <CircleChevronRight className="bt-chev" size={14} strokeWidth={2.2} />
              </a>
            ))}
            <span className="bt-auth">
              <a href="/login" className="bt-login" data-bt-match="/login"><LogIn size={13} /> Login</a>
              <span>|</span>
              <a href="/register" data-bt-match="/register"><UserPlus size={13} /> Sign up</a>
            </span>
          </nav>
        </div>
        <button type="button" className="bt-menu-btn" data-bt-menu="" aria-label="Open menu" aria-expanded="false" aria-controls="bt-mobile-nav">
          <span data-open=""><Menu size={24} /></span>
          <span data-close="" style={{ display: "none" }}><X size={24} /></span>
        </button>
      </div>
      <div className="bt-container bt-mobile-call"><a href={TEL}>Call Us {PHONE}</a></div>
      <nav id="bt-mobile-nav" aria-label="Mobile" className="bt-mobile-nav" data-bt-mobile-nav="">
        <ul className="bt-container">
          {NAV.map((n) => (
            <li key={n.href}><a href={n.href} data-bt-match={n.match}>{n.label}</a></li>
          ))}
          <li><a href="/login" data-bt-match="/login">Login</a></li>
          <li><a href="/register" data-bt-match="/register">Sign up</a></li>
        </ul>
      </nav>
    </header>
  );
}

const SOCIAL = [
  { href: "https://www.facebook.com/buildersterminal/", label: "Facebook", d: "M20 2H4a2 2 0 00-2 2v16a2 2 0 002 2h8.6v-7H10v-2.8h2.6V10c0-2.6 1.6-4 3.9-4 1.1 0 2 .1 2.3.1v2.7h-1.6c-1.3 0-1.5.6-1.5 1.5v1.9h3l-.4 2.8h-2.6v7H20a2 2 0 002-2V4a2 2 0 00-2-2z" },
  { href: "https://twitter.com/builderterminal", label: "Twitter", d: "M23 4.6a9.3 9.3 0 01-2.6.7 4.6 4.6 0 002-2.5 9.2 9.2 0 01-2.9 1.1 4.6 4.6 0 00-7.8 4.2A13 13 0 011.6 3.2a4.6 4.6 0 001.4 6.1 4.6 4.6 0 01-2-.6v.1a4.6 4.6 0 003.7 4.5 4.6 4.6 0 01-2.1.1 4.6 4.6 0 004.3 3.2A9.2 9.2 0 010 18.5 13 13 0 007 20.6c8.5 0 13.1-7 13.1-13.1v-.6A9.3 9.3 0 0023 4.6z" },
  { href: "https://www.instagram.com/buildersterminal/", label: "Instagram", d: "M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3.1 0-4.1.1C3.8 2.3 2.3 3.8 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 4.1 1.7 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c4.1-.2 5.6-1.7 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-4.1-1.7-5.6-5.8-5.8C15.1 2 14.7 2 12 2z" },
  { href: "https://www.linkedin.com/in/reece-f-1064b01b1/", label: "LinkedIn", d: "M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4V9z" },
];

function Footer() {
  const cols = [FOOTER_SERVICES.slice(0, 8), FOOTER_SERVICES.slice(8, 16), FOOTER_SERVICES.slice(16)];
  return (
    <footer className="bt-footer">
      <div className="bt-container bt-footer-grid">
        <div>
          <h2>Home Owners</h2>
          <ul>
            <li><a href="/post-job">Post a job</a></li>
            <li><a href="/start-builder">Tradesmen Membership</a></li>
            <li><a href="/contact-us">Support</a></li>
            <li><a href="/how-it-works">How it works</a></li>
            <li><a href="/advice">Competitions</a></li>
          </ul>
        </div>
        {cols.map((col, i) => (
          <div key={i}>
            <h2 className={i === 0 ? "" : "bt-footer-h-spacer"} aria-hidden={i === 0 ? undefined : true}>{i === 0 ? "Services" : " "}</h2>
            <ul>
              {col.map(([label, slug], j) => (
                <li key={j}><a href={`/${slug}`}>{label}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="bt-footer-bottom">
        <div className="bt-social">
          {SOCIAL.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={s.d} /></svg>
            </a>
          ))}
        </div>
        <p>
          Builders Terminal &copy; <span data-bt-year="">{new Date().getFullYear()}</span> - <a href="/privacy-policy">Privacy Policy</a> &middot;{" "}
          <a href="/terms">Terms &amp; Conditions</a>
        </p>
      </div>
    </footer>
  );
}

export function Page({ children, home = false }: { children: ReactNode; home?: boolean }) {
  return (
    <div className={`bt${home ? " bt-home" : ""}`}>
      <Header home={home} />
      <main>{children}</main>
      <Footer />
      <button type="button" className="bt-top" data-bt-top="" aria-label="Back to top"><ChevronUp size={24} /></button>
    </div>
  );
}

/** Placeholder that bt.js turns into a GHL form / survey / calendar iframe. */
function Embed({ cfg, type, title, height = 600, params }: { cfg: string; type: "form" | "survey" | "booking"; title: string; height?: number; params?: string }) {
  return (
    <div className="bt-embed" data-bt-embed={cfg} data-bt-type={type} data-bt-title={title} data-bt-height={height} data-bt-params={params}>
      <noscript>Please enable JavaScript to use this form.</noscript>
    </div>
  );
}

const Html = ({ html, className }: { html: string; className?: string }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
);

/* ---------- pages ---------- */

/** The original hero wave (same path, two layers in two blues). */
const WAVE =
  "M-0.000,33.000 C-0.000,33.000 80.000,54.000 113.000,83.000 C146.000,112.000 147.000,152.000 183.000,174.000 C219.000,196.000 288.000,172.000 334.000,193.000 C380.000,214.000 379.000,282.000 427.000,317.000 C475.000,352.000 548.000,336.000 588.000,371.000 C628.000,406.000 614.000,483.000 647.000,513.000 C680.000,543.000 786.000,537.000 841.000,587.000 C896.000,637.000 885.000,739.000 932.000,776.000 C979.000,813.000 1026.000,796.000 1069.000,817.000 C1112.000,838.000 1135.000,865.000 1189.000,893.000 C1243.000,921.000 1433.000,970.000 1433.000,970.000 L1446.000,0.000 L-0.000,33.000 Z";

function Stars({ n }: { n: number }) {
  return (
    <span className="bt-stars" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={i < n ? "is-on" : ""} />
      ))}
    </span>
  );
}

export function HomePage() {
  return (
    <Page home>
      <section className="bt-hero">
        <div className="bt-deco" aria-hidden="true">
          <div className="bt-deco-item bt-deco-1">
            <svg viewBox="0 0 1446 970" preserveAspectRatio="none"><path d={WAVE} /></svg>
          </div>
          <div className="bt-deco-item bt-deco-2">
            <svg viewBox="0 0 1446 970" preserveAspectRatio="none"><path d={WAVE} /></svg>
          </div>
        </div>
        <div className="bt-container bt-hero-grid">
          <div className="bt-hero-copy">
            <h1 className="bt-hero-title">Welcome To<br /><span className="bt-blue">Builders</span> Terminal</h1>
            <div className="bt-hero-cards">
              <div className="bt-hero-card">
                <h2>For Customers</h2>
                <p>Post a job through us and we will find local tradesmen for you. Absolutely free of charge!</p>
                <a href="/post-job" className="bt-hero-btn">Post Your Job</a>
              </div>
              <div className="bt-hero-card">
                <h2>For Tradesmen</h2>
                <p>Find more work from customers or collaboration offers from other tradesmen. Small monthly fee apply.</p>
                <a href="/register-builder" className="bt-hero-btn">Apply Today</a>
              </div>
            </div>
          </div>
          <div className="bt-hero-media">
            <p className="bt-hero-title-m">Welcome To<br /><span className="bt-big">Builders</span> Terminal</p>
            <Art name="hero" alt="Smiling builder with a bucket and trowel behind a brick wall" className="bt-hero-img"><img src={HERO_IMG} alt="Smiling builder with a bucket and trowel behind a brick wall" width={304} height={278} /></Art>
          </div>
        </div>
      </section>

      <section className="bt-about">
        <div className="bt-container">
          <h2 className="bt-about-title">About Us</h2>
          <p className="bt-about-sub">A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <div className="bt-split">
            <Art name="aboutCustomers" alt="Laptop on a desk" className="bt-about-img"><LaptopScene /></Art>
            <div className="bt-split-text">
              <h3>Customers Post a Job for Free</h3>
              <p>
                Whether you’re looking for builders in London, plumbers in Putney, new kitchen in Stratford or Carpenter in
                Clapham. Take a moment to tell us and share a few details about your job – then your work is done! We do all
                the running around so that you don’t have to! Contacting local professionals is very time consuming, so we do
                it for you saving you hours of time.
              </p>
              <a href="/post-job" className="bt-hero-btn bt-sm">Post Your Job</a>
            </div>
          </div>
          <div className="bt-split bt-split-rev">
            <Art name="aboutTradesmen" alt="Tradesman laying bricks on a building site" className="bt-about-img"><TradesmanScene /></Art>
            <div className="bt-split-text">
              <h3>Local Expert Tradesmen</h3>
              <p>
                There are plenty of jobs that may fit your availability. This is easier said than done. So if you have 3 hours
                spare or a day free to travel 10 miles, your next job is waiting for you. Why not join us today! It’s free for
                14 days and then only costs £20/month pay as you go to receive unlimited enquiries.
              </p>
              <a href="/register-builder" className="bt-hero-btn bt-sm">Apply Today</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bt-band">
        <div className="bt-container">
          <h2>Jobs For Tradesmen</h2>
          <p>A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <ul className="bt-trades">
            {HOME_TRADES.map(([label, id], i) => (
              <li key={i}>
                <CornerDownRight className="bt-trade-ic" />
                <a href={`/post-job?job_category=${encodeURIComponent(catName(id))}`}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bt-clients">
        <div className="bt-container">
          <div className="bt-testi-head">
            <h2>Customer <b>Testimonials</b></h2>
            <div className="bt-arrows" data-bt-arrows="">
              <button type="button" data-bt-prev="" aria-label="Previous testimonials"><ChevronLeft size={16} /></button>
              <button type="button" data-bt-next="" aria-label="Next testimonials"><ChevronRight size={16} /></button>
            </div>
          </div>
          <div className="bt-carousel" data-bt-carousel="" aria-roledescription="carousel" aria-label="Customer testimonials">
            <div className="bt-track">
              {TESTIMONIALS.map((t, i) => (
                <figure className="bt-slide" key={i}>
                  <blockquote className="bt-quote"><p>{t.quote}</p></blockquote>
                  <figcaption className="bt-person">
                    <span className="bt-avatar" aria-hidden="true">{t.name.split(" ").map((p) => p[0]).join("")}</span>
                    <span className="bt-overview">
                      <b className="bt-person-name">{t.name}</b>
                      <Stars n={t.stars} />
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="bt-dots" data-bt-dots="" />
        </div>
      </section>
    </Page>
  );
}

/* ---------- inner pages (laid out like the original site) ---------- */

/** Blueprint-style picture tile with a trade icon, used where the original shows stock photos. */
const CAT_ICON: Record<number, LucideIcon> = {
  3: Building2, 2: Droplets, 4: Thermometer, 5: Hammer, 6: Zap, 7: Home, 8: Flame, 9: Wrench, 10: CookingPot,
  11: House, 12: ShieldCheck, 13: Grid3x3, 14: AppWindow, 15: Bath,
};
function TradeTile({ cat, className = "" }: { cat: number; className?: string }) {
  const Icon = CAT_ICON[cat] ?? Wrench;
  return (
    <div className={`bt-tile ${className}`} aria-hidden="true">
      <Icon strokeWidth={1.3} />
    </div>
  );
}

export function PostJobPage() {
  return (
    <Page>
      <div className="bt-page bt-plain">
        <div className="bt-container">
          <Embed cfg="postJobSurvey" type="survey" title="Post a Job" height={700} />
        </div>
      </div>
    </Page>
  );
}

export function RegisterBuilderPage() {
  return (
    <Page>
      <div className="bt-page bt-plain">
        <div className="bt-container">
          <Embed cfg="tradesmanSurvey" type="survey" title="Tradesman sign up" height={760} />
        </div>
      </div>
    </Page>
  );
}

const STEPS = [
  { icon: MousePointerClick, title: "Pick the jobs you want", text: "We’ll only send you leads where you want them. You choose which leads you’re interested in." },
  { icon: Users, title: "Homeowners shortlist", text: "Homeowners make their choice based on the profiles and feedback of interested trades." },
  { icon: PhoneCall, title: "Call to arrange a quote", text: "Once shortlisted, we’ll put you in touch with the homeowner so you can arrange a visit and quote." },
];

export function StartBuilderPage() {
  return (
    <Page>
      <div className="bt-page">
        <section className="bt-container bt-sb-hero">
          <div>
            <h1 className="bt-sb-title">Your next job is just around the corner</h1>
            <p className="bt-sb-text">
              There’s plenty of local work but finding it is easier said than done. On Builders Terminal, you choose your
              trades and how far you’ll travel, so every lead you receive is exactly where you want to work.
            </p>
            <a href="/register-builder" className="bt-btn-green">Apply Today</a>
          </div>
          <Art name="aboutTradesmen" alt="Tradesman laying bricks on a building site" className="bt-sb-img"><TradesmanScene /></Art>
        </section>
        <section className="bt-container bt-sb-features">
          <h2 className="bt-sb-h2">Pay as you go simplicity</h2>
          <p className="bt-sb-sub">
            There are no joining fees. Try it free for 14 days, then it’s just £20/month to receive unlimited enquiries.
            Learn more about how Builders Terminal works.
          </p>
          <div className="bt-grid-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div className="bt-card bt-sb-card" key={title}>
                <span className="bt-icon-circle"><Icon /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Page>
  );
}

/* Sign in / sign up (laid out like the original "Member Sign In" / "Member Sign Up" pages).
   Accounts live in GHL (Client Portal or Memberships), so passwords are typed on GHL's own
   sign-in page: this page only picks the account type and sends the visitor there. */
export function LoginPage() {
  return (
    <Page>
      <div className="bt-page bt-auth-page">
        <div className="bt-container">
          <div className="bt-auth-card">
            <div className="bt-auth-main">
              <h1 className="bt-auth-h1">Member Sign In</h1>
              <form data-bt-login="" className="bt-auth-form" noValidate>
                <label htmlFor="bt-user-type" className="bt-auth-label">User Type</label>
                <select id="bt-user-type" name="userType" className="bt-auth-input" defaultValue="customer">
                  <option value="customer">User</option>
                  <option value="tradesman">Tradesman</option>
                </select>
                <p className="bt-auth-help">You&apos;ll sign in with your email and password on our secure members page.</p>
                <button type="submit" className="bt-auth-btn">Login</button>
                <p className="bt-auth-msg" data-bt-login-msg="" role="alert" hidden />
              </form>
            </div>
            <div className="bt-auth-side">
              <h2>New to Builders Terminal?</h2>
              <p>Get started now. It&apos;s fast and easy!</p>
              <a href="/register" className="bt-auth-btn">Sign Up</a>
              <p className="bt-auth-small">Are you a tradesman? <a href="/register-builder">Apply here</a></p>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}

export function RegisterPage() {
  return (
    <Page>
      <div className="bt-page bt-auth-page">
        <div className="bt-container">
          <div className="bt-auth-card bt-auth-card-single">
            <h1 className="bt-auth-h1">Member Sign Up</h1>
            <Embed cfg="signupForm" type="form" title="Member sign up" height={620} />
            <p className="bt-auth-portal" data-bt-portal="signupUrl" hidden>
              <a href="#" className="bt-auth-btn" data-bt-link="signupUrl">Create your account</a>
            </p>
            <p className="bt-auth-small">Already have an account? <a href="/login">Login here</a></p>
            <p className="bt-auth-small">Are you a tradesman? <a href="/register-builder">Apply here</a></p>
          </div>
        </div>
      </div>
    </Page>
  );
}

export function ContactPage() {
  return (
    <Page>
      <div className="bt-page bt-pad">
        <div className="bt-container bt-narrow">
          <div className="bt-card bt-contact-card">
            <span className="bt-contact-icon" aria-hidden="true">
              <Rocket size={34} strokeWidth={1.8} />
            </span>
            <h1 className="bt-contact-h1">Drop Us a Message</h1>
            <Embed cfg="contactForm" type="form" title="Contact us" height={480} />
          </div>
          <div className="bt-card bt-card-pad bt-mt-8" data-bt-optional="bookingCalendar">
            <h2 className="bt-contact-h1">Prefer to talk? Book a call</h2>
            <Embed cfg="bookingCalendar" type="booking" title="Book a call" height={700} />
          </div>
        </div>
      </div>
    </Page>
  );
}

function Subnav() {
  const links = [
    { href: "/advice", label: "Advice", icon: BookOpen, match: "/advice" },
    { href: "/hiring-advice", label: "Hiring Advice", icon: HardHat, match: "/hiring-advice" },
    { href: "/pricing-advice", label: "Pricing Guides", icon: PoundSterling, match: "/pricing-advice" },
    { href: "/advice-trust-marks", label: "Trust Marks", icon: ShieldCheck, match: "/advice-trust-marks" },
    { href: "/how-it-works", label: "How it works", icon: Wrench, match: "/how-it-works" },
  ];
  return (
    <nav aria-label="Advice" className="bt-subnav">
      <ul className="bt-container">
        {links.map(({ href, label, icon: Icon, match }) => (
          <li key={href}><a href={href} data-bt-match={match}><Icon /> {label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

/** Row of three picture cards, as on the original Advice centre. */
function AdviceCards({ slugs }: { slugs: string[] }) {
  return (
    <div className="bt-grid-3 bt-adv-row">
      {slugs.map((s) => {
        const a = ADVICE_BY_SLUG[s];
        return (
          <a key={s} href={`/${s}`} className="bt-pic-card">
            <AdviceIcon icon={a.icon} className="bt-tile bt-pic" />
            <span>{a.title}</span>
          </a>
        );
      })}
    </div>
  );
}

function FeatureCard({ title, text, href, cta, art, reverse = false }: { title: string; text: string; href: string; cta: string; art: ReactNode; reverse?: boolean }) {
  return (
    <section className={`bt-feature-card${reverse ? " is-rev" : ""}`}>
      <div className="bt-feature-copy">
        <h2>{title}</h2>
        <p>{text}</p>
        <a href={href} className="bt-btn-green">{cta}</a>
      </div>
      <div className="bt-feature-art">{art}</div>
    </section>
  );
}

export function AdviceHubPage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-adv">
          <h1 className="bt-adv-title">Advice centre</h1>
          <AdviceCards slugs={["advice-planning-permission", "advice-building-regulations", "advice-permitted-development"]} />
          <FeatureCard
            title="Advice on hiring a tradesman"
            text="Detailed advice for how to choose, hire and work with tradespeople and ensure a successful project."
            href="/hiring-advice"
            cta="Read our hiring advice"
            art={<TradeTile cat={9} className="bt-feature-tile" />}
          />
          <AdviceCards slugs={["advice-electrical-safety", "advice-gas-safety", "advice-carbon-monoxide"]} />
          <FeatureCard
            reverse
            title="Pricing guides"
            text="Before you can tackle any project, you'll want to get a good idea of how much the job will cost. Our comprehensive guides will show you the price of home improvement work."
            href="/pricing-advice"
            cta="Read More"
            art={<AdviceIcon icon="pricing" className="bt-tile bt-feature-tile" />}
          />
          <AdviceCards slugs={["advice-understanding-contracts", "advice-dealing-dispute", "advice-building-noise"]} />
          <FeatureCard
            title="Trust Marks"
            text="Find out which accreditations and registrations to look for when you hire, and how to check them for yourself."
            href="/advice-trust-marks"
            cta="Read More"
            art={<AdviceIcon icon="trust" className="bt-tile bt-feature-tile" />}
          />
        </div>
      </div>
    </Page>
  );
}

/* Hiring advice + pricing guides: card grids like the original. Each card opens the
   Post a Job survey with the matching category, so homeowners can get quotes straight away. */
const HIRING: [string, number][] = [
  ["Architectural services", 3], ["Bathroom fitting", 15], ["Bricklaying", 3], ["Carpentry & joinery", 9], ["Carpet fitting", 9],
  ["Chimneys & fireplaces", 11], ["Conservatories", 7], ["Conversions", 7], ["Damp proofing", 3], ["Demolition & clearing", 5],
  ["Driveways", 3], ["Electrical", 6], ["Extensions", 7], ["Fascias, soffits & guttering", 11], ["Fencing specialist", 9],
  ["Flooring", 9], ["Gas work", 8], ["Groundwork & foundations", 3], ["Handyman", 9], ["Heating", 4],
  ["Insulation specialists", 3], ["Kitchen fitting", 10], ["Landscape gardening", 9], ["Locksmiths", 12], ["Loft conversions", 7],
  ["New builds", 3], ["Painting & decorating", PAINTING], ["Plastering", 3], ["Plumbing", 2], ["Restoration and refurbishment", 3],
  ["Roofing", 11], ["Security systems", 12], ["Stonemasonry", 3], ["Tiling", 13], ["Tree Surgery", 9], ["Windows", 14],
];

const PRICING: [string[], number][] = [
  [["Architect costs", "Structural engineer costs", "New build house costs"], 3],
  [["Bathroom fitting costs", "Wet room costs", "Shower fitting costs"], 15],
  [["New boiler & boiler repair cost"], 4],
  [["Carpet fitting costs"], 9],
  [["CCTV & security installation costs"], 12],
  [["Cost of installing central heating"], 4],
  [["Chimney sweep costs"], 11],
  [["Chimney repair costs"], 11],
  [["Conservatory costs"], 7],
  [["Damp proofing costs"], 3],
  [["Demolition costs"], 5],
  [["Driveway paving costs"], 3],
  [["Electrician costs", "Cost to rewire a house", "Electrical safety certificate cost"], 6],
  [["Fascias & soffits costs"], 11],
  [["Fencing costs"], 9],
  [["Garden landscaping costs", "New garden decking cost", "Laying turf cost", "Artificial grass installation cost", "Building a new patio cost"], 9],
  [["Gutter repair costs"], 11],
  [["Gutter cleaning costs"], 11],
  [["Handyman costs", "Flat pack furniture assembly costs"], 9],
  [["Home extension costs", "Bathroom extension costs", "Kitchen extension costs", "Bungalow extension cost", "Conservatory extension cost"], 7],
  [["Insulation costs", "Cavity wall insulation costs", "Loft insulation costs", "Roof insulation costs"], 3],
  [["Kitchen fitting costs", "Kitchen worktop fitting costs"], 10],
  [["Laminate flooring installation costs"], 9],
  [["Loft conversion costs", "Bungalow loft conversion costs", "Dormer loft conversion cost", "Hip to gable loft conversion costs", "Mansard loft conversion costs"], 7],
  [["Locksmith costs"], 12],
  [["Painting and decorating costs"], PAINTING],
  [["Plastering & rendering cost"], 3],
  [["Plumbing costs", "Bathroom plumbing costs"], 2],
  [["Repointing and bricklaying costs"], 3],
  [["Roofing costs", "Roof repair costs"], 11],
  [["Tiling costs"], 13],
  [["Tree removal costs"], 9],
  [["Wood floor installation costs"], 9],
  [["New window cost", "Window replacement & fitting costs", "Double glazed window costs"], 14],
  [["Underfloor heating costs"], 4],
];

const quoteLink = (cat: number) => `/post-job?job_category=${encodeURIComponent(catName(cat))}`;

function GuideIntro({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <h1 className="bt-adv-title">{title}</h1>
      <p className="bt-adv-sub">{sub}</p>
    </>
  );
}

function GuideText({ slug }: { slug: string }) {
  const { html } = renderMarkdown(ADVICE_BY_SLUG[slug].body);
  return <article className="bt-card bt-card-pad bt-prose bt-guide-text"><Html html={html} /></article>;
}

export function HiringAdvicePage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-adv">
          <GuideIntro
            title="Hiring advice"
            sub="From tree surgeons to tilers, from plumbers to plasterers, we have detailed advice on how to choose, hire and work with tradespeople and ensure a successful project from start to finish."
          />
          <div className="bt-grid-3 bt-adv-row">
            {HIRING.map(([label, cat]) => (
              <a key={label} href={quoteLink(cat)} className="bt-pic-card">
                <TradeTile cat={cat} className="bt-pic" />
                <span>{label}</span>
              </a>
            ))}
          </div>
          <GuideText slug="hiring-advice" />
        </div>
      </div>
    </Page>
  );
}

export function PricingAdvicePage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-adv">
          <GuideIntro
            title="Pricing guides"
            sub="Before you can tackle any project, you'll want to get a good idea of how much the job will cost. Our comprehensive guides will show you the price of any home improvement work."
          />
          <div className="bt-grid-3 bt-adv-row">
            {PRICING.map(([items, cat]) => (
              <a key={items[0]} href={quoteLink(cat)} className="bt-pic-card bt-price-card">
                <TradeTile cat={cat} className="bt-pic" />
                <span className="bt-price-list">
                  {items.map((it) => <span key={it}>{it}</span>)}
                </span>
              </a>
            ))}
          </div>
          <GuideText slug="pricing-advice" />
        </div>
      </div>
    </Page>
  );
}

export function ArticlePage({ a }: { a: AdviceArticle }) {
  const { html, toc, readingMinutes } = renderMarkdown(a.body);
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <AdviceIcon icon={a.icon} size="lg" className="bt-tile bt-tile-lg bt-article-banner" />
        <div className="bt-container bt-article-grid">
          <aside className="bt-card bt-toc">
            <nav aria-label="Contents">
              <h2>Contents</h2>
              <ul>
                {toc.filter((t) => t.depth === 2).map((t) => (
                  <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>
                ))}
              </ul>
            </nav>
          </aside>
          <article className="bt-card bt-article">
            <h1>{a.title}</h1>
            <p className="bt-reading">Reading time: {readingMinutes} minute{readingMinutes === 1 ? "" : "s"}</p>
            <Html className="bt-prose bt-article-body" html={html} />
          </article>
        </div>
      </div>
    </Page>
  );
}

export function AreaLandingPage({ p }: { p: AreaPage }) {
  const { html } = renderMarkdown(p.body);
  return (
    <Page>
      <div className="bt-page bt-area">
        <div className="bt-container">
          <h1 className="bt-area-h1">{p.h1}</h1>
          <Embed
            cfg="postJobSurvey"
            type="survey"
            title="Post a Job"
            height={700}
            params={`job_category=${encodeURIComponent(catName(p.categoryId))}&job_source_page=${encodeURIComponent(p.slug)}`}
          />
          <article className="bt-area-body"><Html html={html} /></article>
        </div>
      </div>
    </Page>
  );
}

const CUSTOMER_STEPS = [
  ["Post your job", "Tell us what you need in a few quick steps. It's free and there's no obligation."],
  ["We find local trades", "Your job goes to tradesmen who do that work and cover your postcode."],
  ["Hear from tradesmen", "Interested tradesmen get in touch with a short message about your job."],
  ["Choose and talk", "Pick the ones you like and arrange quotes. You're never obliged to hire."],
];
const TRADE_STEPS = [
  ["Apply", "Tell us about you, your business and your trades."],
  ["Get leads", "We send you each matching job in your area."],
  ["Register interest", "Send the homeowner a short message about why you're right for the job."],
  ["Win work", "Arrange a visit and quote with homeowners who choose you."],
];

function StepsCard({ title, items, cta }: { title: string; items: string[][]; cta: ReactNode }) {
  return (
    <section className="bt-feature-card bt-steps-card">
      <div>
        <h2>{title}</h2>
        <ol className="bt-steps">
          {items.map(([h, t], i) => (
            <li key={h}>
              <span className="bt-step-num">{i + 1}</span>
              <h3>{h}</h3>
              <p>{t}</p>
            </li>
          ))}
        </ol>
        <div className="bt-mt-8">{cta}</div>
      </div>
    </section>
  );
}

export function HowItWorksPage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-adv">
          <h1 className="bt-adv-title">How it works</h1>
          <StepsCard title="For homeowners" items={CUSTOMER_STEPS} cta={<a href="/post-job" className="bt-btn-green">Post Your Job</a>} />
          <StepsCard title="For tradesmen" items={TRADE_STEPS} cta={<a href="/start-builder" className="bt-btn-green">Tradesmen Membership</a>} />
        </div>
      </div>
    </Page>
  );
}

export function LegalPage({ title, body }: { title: string; body: string }) {
  const { html } = renderMarkdown(body);
  return (
    <Page>
      <div className="bt-page bt-legal">
        <article className="bt-container">
          <h1>{title}</h1>
          <Html className="bt-legal-body" html={html} />
        </article>
      </div>
    </Page>
  );
}
