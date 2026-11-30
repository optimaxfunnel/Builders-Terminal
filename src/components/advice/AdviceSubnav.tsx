"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, HardHat, PoundSterling, ShieldCheck, Wrench } from "lucide-react";

const LINKS = [
  { href: "/advice", label: "Advice", icon: BookOpen },
  { href: "/hiring-advice", label: "Hiring Advice", icon: HardHat },
  { href: "/pricing-advice", label: "Pricing Guides", icon: PoundSterling },
  { href: "/advice-trust-marks", label: "Trust Marks", icon: ShieldCheck },
  { href: "/how-it-works", label: "How it works", icon: Wrench },
];

export default function AdviceSubnav() {
  const path = usePathname();
  return (
    <nav aria-label="Advice" className="border-b border-line bg-white">
      <ul className="container-bt flex gap-1 overflow-x-auto py-2 text-[13px]">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-[3px] px-3 py-1.5 ${active ? "bg-brand text-white" : "text-body hover:text-brand"}`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
