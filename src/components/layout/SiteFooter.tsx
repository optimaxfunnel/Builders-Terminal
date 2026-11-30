import Link from "next/link";
import { AREA_PAGES } from "@/content/areas";

const HOME_OWNERS = [
  { href: "/post-job", label: "Post a job" },
  { href: "/start-builder", label: "Tradesmen Membership" },
  { href: "/contact-us", label: "Support" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/advice", label: "Advice centre" },
];

function Social({ href, label, path }: { href: string; label: string; path: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="opacity-90 hover:opacity-100">
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d={path} />
      </svg>
    </a>
  );
}

export default function SiteFooter() {
  return (
    <footer className="bg-brand text-white">
      <div className="container-bt grid gap-8 py-12 md:grid-cols-[200px_1fr]">
        <div>
          <h2 className="mb-4 text-[16px] font-medium uppercase tracking-wide">Home Owners</h2>
          <ul className="space-y-1.5 text-[13px]">
            {HOME_OWNERS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:underline">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-[16px] font-medium uppercase tracking-wide">Services</h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2 lg:grid-cols-3">
            {AREA_PAGES.map((a) => (
              <li key={a.slug}>
                <Link href={`/${a.slug}`} className="hover:underline">{a.navLabel}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="container-bt flex flex-col items-center gap-2 py-4 text-[12px]">
          <div className="flex items-center gap-4">
            <Social href="https://www.facebook.com/buildersterminal/" label="Facebook" path="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.5V11H7v4h3v9h4v-9h3l1-4h-4V8.6c0-.4.3-.6.6-.6H14z" />
            <Social href="https://twitter.com/builderterminal" label="X (Twitter)" path="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
            <Social href="https://www.instagram.com/buildersterminal/" label="Instagram" path="M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3.1 0-4.1.1C3.8 2.3 2.3 3.8 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 4.1 1.7 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c4.1-.2 5.6-1.7 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-4.1-1.7-5.6-5.8-5.8C15.1 2 14.7 2 12 2z" />
            <Social href="https://www.linkedin.com/company/buildersterminal" label="LinkedIn" path="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4V9z" />
          </div>
          <p>
            Builders Terminal &copy; {new Date().getFullYear()} &ndash;{" "}
            <Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link> &middot;{" "}
            <Link href="/terms" className="hover:underline">Terms &amp; Conditions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
