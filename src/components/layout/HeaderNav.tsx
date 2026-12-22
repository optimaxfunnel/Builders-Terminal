"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleChevronRight, LayoutDashboard, LogIn, LogOut, Menu, Phone, UserPlus, X } from "lucide-react";

const NAV = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/advice", label: "Advice", match: (p: string) => p.startsWith("/advice") || p.endsWith("-advice") },
  { href: "/post-job", label: "Post a Job", match: (p: string) => p === "/post-job" },
  {
    href: "/start-builder",
    label: "Tradesmen Membership",
    match: (p: string) => p === "/start-builder" || p === "/register-builder",
  },
  { href: "/contact-us", label: "Contact Us", match: (p: string) => p === "/contact-us" },
];

type Props = { user: { name: string; role: string; home: string } | null };

export default function HeaderNav({ user }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const account = user?.role === "ADMIN" ? "Admin" : "My Account";
  const linkProps = (n: (typeof NAV)[number]) => {
    const active = n.match(pathname);
    return { href: n.href, "aria-current": active ? ("page" as const) : undefined };
  };

  return (
    <header className={`bt bt-header${pathname === "/" ? " bt-header-home" : ""}`}>
      <div className="bt-container bt-header-row">
        <Link href="/" className="bt-logo" aria-label="Builders Terminal home">
          <span className="bt-logo-text">BuildersTerminal</span>
        </Link>

        <div className="bt-desktop-nav">
          <a href="tel:+447779991313" className="bt-call">
            Call Us <Phone size={14} /> +44 7779 991313
          </a>
          <nav aria-label="Main" className="bt-nav">
            {NAV.map((n) => (
              <Link key={n.href} {...linkProps(n)} className={`bt-nav-link${n.match(pathname) ? " is-active" : ""}`}>
                {n.label}
                <CircleChevronRight className="bt-chev" size={14} strokeWidth={2.2} />
              </Link>
            ))}
            <span className="bt-auth">
              {user ? (
                <>
                  <Link href={user.home} className="bt-login"><LayoutDashboard size={13} /> {account}</Link>
                  <span>|</span>
                  <button type="button" onClick={logout}><LogOut size={13} /> Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="bt-login"><LogIn size={13} /> Login</Link>
                  <span>|</span>
                  <Link href="/register"><UserPlus size={13} /> Sign up</Link>
                </>
              )}
            </span>
          </nav>
        </div>

        <button
          type="button"
          className="bt-menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className="bt-container bt-mobile-call"><a href="tel:+447779991313">Call Us +44 7779 991313</a></div>

      <nav id="mobile-nav" aria-label="Mobile" className={`bt-mobile-nav${open ? " is-open" : ""}`}>
        <ul className="bt-container">
          {NAV.map((n) => (
            <li key={n.href}><Link {...linkProps(n)} className={n.match(pathname) ? "is-active" : undefined}>{n.label}</Link></li>
          ))}
          {user ? (
            <>
              <li><Link href={user.home}>{account}</Link></li>
              <li><button type="button" onClick={logout}>Logout</button></li>
            </>
          ) : (
            <>
              <li><Link href="/login">Login</Link></li>
              <li><Link href="/register">Sign up</Link></li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
