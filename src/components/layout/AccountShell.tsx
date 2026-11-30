"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = { title: string; subtitle?: string; nav: { href: string; label: string; exact?: boolean }[]; children: React.ReactNode };

/** Two-column account layout with a side menu, used by all three dashboards. */
export default function AccountShell({ title, subtitle, nav, children }: Props) {
  const path = usePathname();
  return (
    <main className="bg-page py-8 md:py-12">
      <div className="container-bt">
        <div className="mb-6">
          <h1 className="text-[28px] font-normal text-ink">{title}</h1>
          {subtitle && <p className="text-[14px] text-muted">{subtitle}</p>}
        </div>
        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <nav aria-label="Account" className="card h-fit overflow-x-auto p-2">
            <ul className="flex gap-1 md:flex-col">
              {nav.map((n) => {
                const active = n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/");
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`block whitespace-nowrap rounded-[3px] px-3 py-2 text-[14px] ${active ? "bg-brand text-white" : "text-body hover:bg-page"}`}
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </main>
  );
}
