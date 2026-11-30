"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, LogIn, LogOut, Menu, Phone, UserPlus, LayoutDashboard, X } from "lucide-react";
import Logo from "./Logo";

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

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <div className="container-bt flex items-center justify-between gap-4 py-3 lg:py-2">
        <Link href="/" aria-label="Builders Terminal home" className="shrink-0">
          <Logo />
        </Link>

        <div className="hidden flex-col items-end lg:flex">
          <a href="tel:+447779991313" className="mb-1 flex items-center gap-1 text-[13px] font-medium text-brand">
            Call Us <Phone className="h-3.5 w-3.5" /> +44 7779 991313
          </a>
          <nav aria-label="Main" className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = n.match(pathname);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-[3px] px-2 py-2 text-[11px] font-medium uppercase tracking-wide transition-colors xl:px-3 xl:text-[12px] ${
                    active ? "bg-brand text-white" : "text-ink hover:text-brand"
                  }`}
                >
                  {n.label}
                  <span className={`grid h-3.5 w-3.5 place-items-center rounded-full ${active ? "bg-white text-brand" : "bg-brand text-white"}`}>
                    <ChevronRight className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                </Link>
              );
            })}
            <span className="ml-2 flex items-center gap-2 whitespace-nowrap text-[11px] font-medium uppercase text-ink xl:ml-3 xl:text-[12px]">
              {user ? (
                <>
                  <Link href={user.home} className="flex items-center gap-1 hover:text-brand">
                    <LayoutDashboard className="h-3.5 w-3.5" /> {user.role === "ADMIN" ? "Admin" : "My Account"}
                  </Link>
                  <span className="text-muted">|</span>
                  <button onClick={logout} className="flex cursor-pointer items-center gap-1 uppercase hover:text-brand">
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex items-center gap-1 hover:text-brand">
                    <LogIn className="h-3.5 w-3.5" /> Login
                  </Link>
                  <span className="text-muted">|</span>
                  <Link href="/register" className="flex items-center gap-1 hover:text-brand">
                    <UserPlus className="h-3.5 w-3.5" /> Sign up
                  </Link>
                </>
              )}
            </span>
          </nav>
        </div>

        <button
          type="button"
          className="grid h-10 w-12 cursor-pointer place-items-center rounded-[4px] bg-brand text-white lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div className="container-bt pb-2 text-right lg:hidden">
        <a href="tel:+447779991313" className="text-[15px] font-bold text-brand">
          Call Us +44 7779 991313
        </a>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-white lg:hidden">
          <ul className="container-bt py-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`block rounded px-3 py-2.5 text-[14px] font-medium uppercase ${
                    n.match(pathname) ? "bg-brand text-white" : "text-ink"
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
            {user ? (
              <>
                <li><Link href={user.home} className="block px-3 py-2.5 text-[14px] font-medium uppercase text-ink">My Account</Link></li>
                <li><button onClick={logout} className="block w-full cursor-pointer px-3 py-2.5 text-left text-[14px] font-medium uppercase text-ink">Logout</button></li>
              </>
            ) : (
              <>
                <li><Link href="/login" className="block px-3 py-2.5 text-[14px] font-medium uppercase text-ink">Login</Link></li>
                <li><Link href="/register" className="block px-3 py-2.5 text-[14px] font-medium uppercase text-ink">Sign up</Link></li>
              </>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
