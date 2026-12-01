// Static page templates for the GoHighLevel export. They're rendered to plain HTML by
// ghl/build.tsx and only use classes from ghl/assets/bt.css (all prefixed bt-).
import type { ReactNode } from "react";
import {
  ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, ChevronUp, Clock, HardHat, LogIn, MapPin, Menu,
  MousePointerClick, Phone, PhoneCall, PoundSterling, ShieldCheck, Star, UserPlus, Users, Wrench, X,
} from "lucide-react";
import { ADVICE, ADVICE_BY_SLUG } from "@/content/advice";
import { AREA_PAGES } from "@/content/areas";
import type { AdviceArticle, AreaPage } from "@/content/types";
import { TRADE_LINKS, CATEGORIES } from "@/data/categories";
import { renderMarkdown } from "@/lib/markdown";
import { HeroBuilder, LaptopScene, TradesmanScene } from "@/components/illustrations";
import AdviceIcon from "@/components/advice/AdviceIcon";

const PHONE = "+44 7779 991313";
const TEL = "tel:+447779991313";

const NAV = [
  { href: "/", label: "Home", match: "/" },
  { href: "/advice", label: "Advice", match: "/advice*|*-advice|/how-it-works" },
  { href: "/post-job", label: "Post a Job", match: "/post-job" },
  { href: "/start-builder", label: "Tradesmen Membership", match: "/start-builder|/register-builder" },
  { href: "/contact-us", label: "Contact Us", match: "/contact-us" },
];

const TESTIMONIALS = [
  { name: "Martin Dodd", quote: "I found Builders Terminal a very useful aid. It showed me all the traders in my area capable of doing the work required. I then received quotes and decided which one I wanted. Easy!" },
  { name: "Penelope Sawell", quote: "Thanks to Builders Terminal as I rent a flat out and know no local, reliable tradesmen. I put my issue in and within a day I had 2 people to choose from to look at the damp in my flat. Probably this is my first port of call." },
];

const catName = (id: number) => CATEGORIES.find((c) => c.id === id)?.name ?? "";

/* ---------- shared layout ---------- */

function Header() {
  return (
    <header className="bt-header">
      <div className="bt-container bt-header-row">
        <a href="/" className="bt-logo" aria-label="Builders Terminal home">BuildersTerminal</a>
        <div className="bt-desktop-nav">
          <a href={TEL} className="bt-call">Call Us <Phone size={14} /> {PHONE}</a>
          <nav aria-label="Main" className="bt-nav">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="bt-nav-link" data-bt-match={n.match}>
                {n.label}
                <span className="bt-dot"><ChevronRight size={10} strokeWidth={3} /></span>
              </a>
            ))}
            <span className="bt-auth">
              <a href="#" data-bt-link="loginUrl"><LogIn size={14} /> Login</a>
              <span data-bt-auth-sep="">|</span>
              <a href="#" data-bt-link="signupUrl"><UserPlus size={14} /> Sign up</a>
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
          <li><a href="#" data-bt-link="loginUrl">Login</a></li>
          <li><a href="#" data-bt-link="signupUrl">Sign up</a></li>
        </ul>
      </nav>
    </header>
  );
}

const SOCIAL = [
  { href: "https://www.facebook.com/buildersterminal/", label: "Facebook", d: "M14 8h3V4h-3c-2.8 0-4 1.7-4 4.5V11H7v4h3v9h4v-9h3l1-4h-4V8.6c0-.4.3-.6.6-.6H14z" },
  { href: "https://twitter.com/builderterminal", label: "X (Twitter)", d: "M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" },
  { href: "https://www.instagram.com/buildersterminal/", label: "Instagram", d: "M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3.1 0-4.1.1C3.8 2.3 2.3 3.8 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 4.1 1.7 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c4.1-.2 5.6-1.7 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-4.1-1.7-5.6-5.8-5.8C15.1 2 14.7 2 12 2z" },
  { href: "https://www.linkedin.com/company/buildersterminal", label: "LinkedIn", d: "M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4V9z" },
];

function Footer() {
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
            <li><a href="/advice">Advice centre</a></li>
          </ul>
        </div>
        <div>
          <h2>Services</h2>
          <ul className="bt-footer-services">
            {AREA_PAGES.map((a) => (
              <li key={a.slug}><a href={`/${a.slug}`}>{a.navLabel}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bt-footer-bottom">
        <div className="bt-social">
          {SOCIAL.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={s.d} /></svg>
            </a>
          ))}
        </div>
        <p>
          Builders Terminal &copy; <span data-bt-year="">{new Date().getFullYear()}</span> &ndash; <a href="/privacy-policy">Privacy Policy</a> &middot;{" "}
          <a href="/terms">Terms &amp; Conditions</a>
        </p>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="bt">
      <Header />
      <main>{children}</main>
      <Footer />
      <button type="button" className="bt-top" data-bt-top="" aria-label="Back to top"><ChevronUp size={20} /></button>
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

export function HomePage() {
  return (
    <Page>
      <section className="bt-hero">
        <svg className="bt-hero-wave" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M120 0 C 60 120, 180 200, 90 320 C 10 430, 120 560, 60 600 L600 600 L600 0 Z" fill="#3d87eb" />
          <path d="M160 0 C 110 110, 210 190, 140 300 C 80 400, 170 520, 120 600 L600 600 L600 0 Z" fill="#2f7be0" opacity=".35" />
        </svg>
        <svg className="bt-hero-left" viewBox="0 0 500 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H380 C 300 150, 420 260, 330 380 C 260 470, 330 560, 300 600 H0 Z" fill="#eef2f7" />
        </svg>
        <div className="bt-container bt-hero-grid">
          <div className="bt-hero-copy">
            <h1 className="bt-hero-title">Welcome To<br /><span className="bt-blue">Builders</span> Terminal</h1>
            <div className="bt-hero-cards">
              <div className="bt-card bt-hero-card">
                <h2>For Customers</h2>
                <p>Post a job through us and we will find local tradesmen for you. Absolutely free of charge!</p>
                <a href="/post-job" className="bt-btn bt-btn-outline">Post Your Job</a>
              </div>
              <div className="bt-card bt-hero-card">
                <h2>For Tradesmen</h2>
                <p>Find more work from customers or collaboration offers from other tradesmen. Small monthly fee applies.</p>
                <a href="/register-builder" className="bt-btn bt-btn-outline">Apply Today</a>
              </div>
            </div>
          </div>
          <div className="bt-hero-media">
            <p className="bt-hero-title-m">Welcome To<br /><span className="bt-big">Builders</span> Terminal</p>
            <div className="bt-hero-art"><HeroBuilder /></div>
          </div>
        </div>
      </section>

      <section className="bt-section">
        <div className="bt-container">
          <h2 className="bt-title">About Us</h2>
          <p className="bt-sub">A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <div className="bt-split">
            <div className="bt-rounded"><LaptopScene /></div>
            <div className="bt-split-text">
              <h3 className="bt-underline">Customers Post a Job for Free</h3>
              <p>
                Whether you&apos;re looking for builders in London, plumbers in Putney, a new kitchen in Stratford or a carpenter in
                Clapham, take a moment to tell us a few details about your job. Then your work is done! We do all the running
                around so that you don&apos;t have to. Contacting local professionals takes a lot of time, so we do it for you.
              </p>
              <a href="/post-job" className="bt-btn bt-btn-outline">Post Your Job</a>
            </div>
          </div>
          <div className="bt-split bt-split-rev">
            <div className="bt-rounded"><TradesmanScene /></div>
            <div className="bt-split-text">
              <h3 className="bt-underline">Local Expert Tradesmen</h3>
              <p>
                There are plenty of jobs that may fit your availability, but finding them is easier said than done. So if you
                have 3 hours spare or a day free to travel 10 miles, your next job is waiting for you. Why not join us today?
                It&apos;s free for 14 days and then only costs £20/month, pay as you go, to receive unlimited enquiries.
              </p>
              <a href="/register-builder" className="bt-btn bt-btn-outline">Apply Today</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bt-band">
        <div className="bt-container">
          <h2>Jobs For Tradesmen</h2>
          <p>A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <ul className="bt-trades">
            {TRADE_LINKS.map((t) => (
              <li key={t.label}>
                <a href={`/post-job?category=${encodeURIComponent(catName(t.categoryId))}`}><Wrench /> {t.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bt-section">
        <div className="bt-container">
          <div className="bt-testi-head">
            <h2><span>Customer</span> Testimonials</h2>
            <div className="bt-arrows" data-bt-arrows="">
              <button type="button" data-bt-prev="" aria-label="Previous testimonials"><ChevronLeft size={16} /></button>
              <button type="button" data-bt-next="" aria-label="Next testimonials"><ChevronRight size={16} /></button>
            </div>
          </div>
          <div className="bt-carousel" data-bt-carousel="" aria-roledescription="carousel" aria-label="Customer testimonials">
            <div className="bt-track">
              {TESTIMONIALS.map((t) => (
                <figure className="bt-slide" key={t.name}>
                  <blockquote className="bt-quote">{t.quote}</blockquote>
                  <figcaption className="bt-person">
                    <span className="bt-avatar">{t.name.split(" ").map((p) => p[0]).join("")}</span>
                    <span>
                      <span className="bt-person-name">{t.name}</span>
                      <span className="bt-stars" aria-label="5 out of 5 stars">
                        {Array.from({ length: 5 }).map((_, i) => <Star key={i} />)}
                      </span>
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

export function PostJobPage() {
  return (
    <Page>
      <div className="bt-page bt-pad">
        <div className="bt-container bt-narrow">
          <div className="bt-card bt-card-pad">
            <h1 className="bt-h1">Post your job for free</h1>
            <Embed cfg="postJobSurvey" type="survey" title="Post a Job" height={700} />
          </div>
        </div>
      </div>
    </Page>
  );
}

export function RegisterBuilderPage() {
  return (
    <Page>
      <div className="bt-page bt-pad">
        <div className="bt-container bt-narrow">
          <div className="bt-card bt-card-pad">
            <h1 className="bt-h1">Sign up to be a tradesperson</h1>
            <p style={{ marginBottom: 24, fontSize: 14 }}>
              Free for 14 days, then £20/month for unlimited leads. Tell us about you, your business and your trades.
            </p>
            <Embed cfg="tradesmanSurvey" type="survey" title="Tradesman sign up" height={760} />
          </div>
        </div>
      </div>
    </Page>
  );
}

const STEPS = [
  { icon: MousePointerClick, title: "Pick the jobs you want", text: "We only send you leads for the trades you choose and within the distance you're willing to travel. You decide which ones to go for." },
  { icon: Users, title: "Homeowners shortlist", text: "Register interest in a lead with a short message. Homeowners choose who to shortlist based on your profile and what you say." },
  { icon: PhoneCall, title: "Call to arrange a quote", text: "Once you're shortlisted we swap contact details straight away, so you can arrange a visit and quote." },
];

export function StartBuilderPage() {
  return (
    <Page>
      <div className="bt-page">
        <section className="bt-container bt-two bt-pad">
          <div>
            <h1 style={{ fontSize: 34, fontWeight: 300, lineHeight: 1.2 }}>Your next job is just around the corner</h1>
            <p style={{ margin: "16px 0 24px" }}>
              There&apos;s plenty of local work, but finding it is easier said than done. On Builders Terminal you choose your
              trades and how far you&apos;ll travel, so every lead you receive is in the area where you want to work.
            </p>
            <a href="/register-builder" className="bt-btn bt-btn-success bt-btn-lg">Apply Today</a>
          </div>
          <div className="bt-card bt-card-pad bt-center" style={{ color: "#3d87eb" }}>
            <MapPin size={80} strokeWidth={1.3} style={{ margin: "0 auto" }} />
            <p style={{ marginTop: 24, color: "#4a4d54", fontSize: 14 }}>
              Leads within <strong style={{ color: "#333" }}>5, 10, 15, 20 or 25+ miles</strong> of your base
            </p>
          </div>
        </section>
      </div>
      <section className="bt-section">
        <div className="bt-container">
          <h2 className="bt-title">Pay as you go simplicity</h2>
          <p className="bt-sub">No joining fee and no contract. Try it free for 14 days, then it&apos;s just <strong>£20/month</strong> for unlimited enquiries. Cancel any time.</p>
          <div className="bt-grid-3 bt-mt-8">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div className="bt-card bt-feature" key={title}>
                <span className="bt-icon-circle"><Icon /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="bt-page bt-pad">
        <div className="bt-container bt-narrow">
          <div className="bt-card bt-card-pad bt-membership">
            <div>
              <h2 style={{ fontSize: 24, marginBottom: 12 }}>Membership</h2>
              <ul className="bt-checks">
                {["14-day free trial", "Unlimited leads in your chosen trades and area", "Alerts the moment a matching job is posted", "Change your trades and travel distance any time"].map((f) => (
                  <li key={f}><Check /> {f}</li>
                ))}
              </ul>
            </div>
            <div className="bt-center">
              <p className="bt-price">£20<small>/month</small></p>
              <a href="/register-builder" className="bt-btn bt-btn-success bt-btn-lg bt-mt-4">Start free trial</a>
            </div>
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
              <svg viewBox="0 0 64 64" width="40" height="40">
                <path d="M40 6c8 0 16 2 18 6 4 2 6 10 6 18L44 50H30L14 34V20z" fill="#3d87eb" transform="rotate(-45 32 32) scale(.8) translate(8 4)" />
                <circle cx="38" cy="26" r="5" fill="#fff" />
                <path d="M16 40l-8 16 16-8z" fill="#00408e" />
              </svg>
            </span>
            <h1 className="bt-center" style={{ fontSize: 24, color: "#3d87eb" }}>Drop Us a Message</h1>
            <p className="bt-center" style={{ fontSize: 14, color: "#8a8d93", margin: "4px 0 24px" }}>
              Or call us on <a href={TEL} style={{ color: "#3d87eb" }}>{PHONE}</a>
            </p>
            <Embed cfg="contactForm" type="form" title="Contact us" height={480} />
          </div>
          <div className="bt-card bt-card-pad bt-mt-8">
            <h2 className="bt-center" style={{ fontSize: 24, marginBottom: 8 }}>Prefer to talk? Book a call</h2>
            <p className="bt-center" style={{ fontSize: 14, marginBottom: 24 }}>Pick a time that suits you and we&apos;ll call you back.</p>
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

function LinkList({ slugs }: { slugs: string[] }) {
  return (
    <ul className="bt-link-list">
      {slugs.map((s) => (
        <li key={s}><a href={`/${s}`}><ArrowRight /> {ADVICE_BY_SLUG[s].title}</a></li>
      ))}
    </ul>
  );
}

export function AdviceHubPage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-pad">
          <h1 className="bt-title">Advice centre</h1>
          <div className="bt-grid-3 bt-mt-8">
            {ADVICE.filter((a) => a.section === "guides").map((a) => (
              <a key={a.slug} href={`/${a.slug}`} className="bt-card bt-advice-card">
                <AdviceIcon icon={a.icon} className="bt-tile" />
                <p>{a.title}</p>
              </a>
            ))}
          </div>
          <section className="bt-card bt-card-pad bt-block">
            <h2>Advice on hiring a tradesman</h2>
            <p>How to choose, hire and work with tradespeople, so your project goes smoothly.</p>
            <a href="/hiring-advice" className="bt-btn bt-btn-outline">Read our hiring advice</a>
            <div className="bt-mt-8"><LinkList slugs={["advice-electrical-safety", "advice-gas-safety", "advice-carbon-monoxide"]} /></div>
          </section>
          <section className="bt-card bt-card-pad bt-block">
            <h2>Pricing guides</h2>
            <p>Before you start any project, you&apos;ll want a good idea of what it will cost. Our guides give typical London prices for common home improvement jobs.</p>
            <a href="/pricing-advice" className="bt-btn bt-btn-outline">Read more</a>
            <div className="bt-mt-8"><LinkList slugs={["advice-understanding-contracts", "advice-dealing-dispute", "advice-building-noise"]} /></div>
          </section>
          <section className="bt-card bt-card-pad bt-block">
            <h2>Trust marks</h2>
            <p>Find out which accreditations and registrations to look for, and how to check them, before you hire.</p>
            <a href="/advice-trust-marks" className="bt-btn bt-btn-outline">Read more</a>
          </section>
        </div>
      </div>
    </Page>
  );
}

export function ArticlePage({ a }: { a: AdviceArticle }) {
  const { html, toc, readingMinutes } = renderMarkdown(a.body);
  const related = ADVICE.filter((x) => x.slug !== a.slug && x.section === a.section).slice(0, 3);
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
          <article className="bt-card bt-card-pad bt-article">
            <h1>{a.title}</h1>
            <p className="bt-reading"><Clock /> Reading time: {readingMinutes} minute{readingMinutes === 1 ? "" : "s"}</p>
            <Html className="bt-prose bt-mt-4" html={html} />
            <div className="bt-cta-box">
              <p>Ready to get started? Post your job for free and we&apos;ll find local tradesmen for you.</p>
              <a href="/post-job" className="bt-btn bt-btn-primary">Post Your Job</a>
            </div>
            {related.length > 0 && (
              <div className="bt-related">
                <h2>Related advice</h2>
                <ul>{related.map((r) => <li key={r.slug}><a href={`/${r.slug}`}>{r.title}</a></li>)}</ul>
              </div>
            )}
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
      <div className="bt-page bt-pad">
        <div className="bt-container">
          <div className="bt-card bt-card-pad">
            <h1 className="bt-h1">{p.h1}</h1>
            <Embed
              cfg="postJobSurvey"
              type="survey"
              title="Post a Job"
              height={700}
              params={`category=${encodeURIComponent(catName(p.categoryId))}&source=${encodeURIComponent(p.slug)}`}
            />
          </div>
          <article className="bt-card bt-card-pad bt-prose bt-mt-8"><Html html={html} /></article>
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
    <section className="bt-card bt-card-pad bt-block">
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
    </section>
  );
}

export function HowItWorksPage() {
  return (
    <Page>
      <div className="bt-page">
        <Subnav />
        <div className="bt-container bt-pad">
          <h1 className="bt-title">How it works</h1>
          <StepsCard title="For homeowners" items={CUSTOMER_STEPS} cta={<a href="/post-job" className="bt-btn bt-btn-primary">Post Your Job</a>} />
          <StepsCard title="For tradesmen" items={TRADE_STEPS} cta={<a href="/start-builder" className="bt-btn bt-btn-success">Tradesmen Membership</a>} />
        </div>
      </div>
    </Page>
  );
}

export function LegalPage({ title, body }: { title: string; body: string }) {
  const { html } = renderMarkdown(body);
  return (
    <Page>
      <div className="bt-page bt-pad">
        <article className="bt-container bt-narrow">
          <div className="bt-card bt-card-pad">
            <h1 className="bt-h1">{title}</h1>
            <Html className="bt-prose" html={html} />
          </div>
        </article>
      </div>
    </Page>
  );
}
