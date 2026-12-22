import Link from "next/link";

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

const SOCIAL = [
  { href: "https://www.facebook.com/buildersterminal/", label: "Facebook", d: "M20 2H4a2 2 0 00-2 2v16a2 2 0 002 2h8.6v-7H10v-2.8h2.6V10c0-2.6 1.6-4 3.9-4 1.1 0 2 .1 2.3.1v2.7h-1.6c-1.3 0-1.5.6-1.5 1.5v1.9h3l-.4 2.8h-2.6v7H20a2 2 0 002-2V4a2 2 0 00-2-2z" },
  { href: "https://twitter.com/builderterminal", label: "Twitter", d: "M23 4.6a9.3 9.3 0 01-2.6.7 4.6 4.6 0 002-2.5 9.2 9.2 0 01-2.9 1.1 4.6 4.6 0 00-7.8 4.2A13 13 0 011.6 3.2a4.6 4.6 0 001.4 6.1 4.6 4.6 0 01-2-.6v.1a4.6 4.6 0 003.7 4.5 4.6 4.6 0 01-2.1.1 4.6 4.6 0 004.3 3.2A9.2 9.2 0 010 18.5 13 13 0 007 20.6c8.5 0 13.1-7 13.1-13.1v-.6A9.3 9.3 0 0023 4.6z" },
  { href: "https://www.instagram.com/buildersterminal/", label: "Instagram", d: "M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3.1 0-4.1.1C3.8 2.3 2.3 3.8 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 4.1 1.7 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c4.1-.2 5.6-1.7 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-4.1-1.7-5.6-5.8-5.8C15.1 2 14.7 2 12 2z" },
  { href: "https://www.linkedin.com/in/reece-f-1064b01b1/", label: "LinkedIn", d: "M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4V9z" },
];

export default function SiteFooter() {
  const cols = [FOOTER_SERVICES.slice(0, 8), FOOTER_SERVICES.slice(8, 16), FOOTER_SERVICES.slice(16)];
  return (
    <footer className="bt bt-footer">
      <div className="bt-container bt-footer-grid">
        <div>
          <h2>Home Owners</h2>
          <ul>
            <li><Link href="/post-job">Post a job</Link></li>
            <li><Link href="/start-builder">Tradesmen Membership</Link></li>
            <li><Link href="/contact-us">Support</Link></li>
            <li><Link href="/how-it-works">How it works</Link></li>
            <li><Link href="/advice">Competitions</Link></li>
          </ul>
        </div>
        {cols.map((col, i) => (
          <div key={i}>
            <h2 className={i === 0 ? "" : "bt-footer-h-spacer"} aria-hidden={i === 0 ? undefined : true}>{i === 0 ? "Services" : " "}</h2>
            <ul>
              {col.map(([label, slug], j) => (
                <li key={j}><Link href={`/${slug}`}>{label}</Link></li>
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
          Builders Terminal &copy; {new Date().getFullYear()} - <Link href="/privacy-policy">Privacy Policy</Link> &middot;{" "}
          <Link href="/terms">Terms &amp; Conditions</Link>
        </p>
      </div>
    </footer>
  );
}
