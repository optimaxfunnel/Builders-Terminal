import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import AdviceSubnav from "@/components/advice/AdviceSubnav";
import AdviceIcon from "@/components/advice/AdviceIcon";
import { ADVICE, ADVICE_BY_SLUG } from "@/content/advice";

export const metadata: Metadata = {
  title: "Advice Centre",
  description: "Guides on planning permission, building regulations, hiring tradesmen, pricing, safety and more.",
  alternates: { canonical: "/advice" },
};

function LinkList({ slugs }: { slugs: string[] }) {
  return (
    <ul className="space-y-2">
      {slugs.map((s) => (
        <li key={s}>
          <Link href={`/${s}`} className="flex items-center gap-2 text-brand hover:underline">
            <ArrowRight className="h-4 w-4" /> {ADVICE_BY_SLUG[s].title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdvicePage() {
  const guides = ADVICE.filter((a) => a.section === "guides");
  return (
    <main className="bg-page">
      <AdviceSubnav />
      <div className="container-bt py-12">
        <h1 className="section-title">Advice centre</h1>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {guides.map((a) => (
            <Link key={a.slug} href={`/${a.slug}`} className="card group overflow-hidden transition-shadow hover:shadow-lg">
              <AdviceIcon icon={a.icon} className="h-40" />
              <p className="p-4 text-center text-ink group-hover:text-brand">{a.title}</p>
            </Link>
          ))}
        </div>

        <section className="card mt-8 grid items-center gap-6 p-6 md:grid-cols-[1fr_260px] md:p-8">
          <div>
            <h2 className="text-[24px] font-normal text-ink">Advice on hiring a tradesman</h2>
            <p className="mt-2 text-[14px]">How to choose, hire and work with tradespeople, so your project goes smoothly.</p>
            <Link href="/hiring-advice" className="btn-outline mt-4">Read our hiring advice</Link>
            <div className="mt-6"><LinkList slugs={["advice-electrical-safety", "advice-gas-safety", "advice-carbon-monoxide"]} /></div>
          </div>
          <div className="hidden h-48 place-items-center rounded-[4px] bg-brand-light/30 text-brand md:grid">
            <Users className="h-24 w-24" strokeWidth={1.2} />
          </div>
        </section>

        <section className="card mt-8 p-6 md:p-8">
          <h2 className="text-[24px] font-normal text-ink">Pricing guides</h2>
          <p className="mt-2 text-[14px]">
            Before you start any project, you&apos;ll want a good idea of what it will cost. Our guides give typical London
            prices for common home improvement jobs.
          </p>
          <Link href="/pricing-advice" className="btn-outline mt-4">Read more</Link>
          <div className="mt-6"><LinkList slugs={["advice-understanding-contracts", "advice-dealing-dispute", "advice-building-noise"]} /></div>
        </section>

        <section className="card mt-8 p-6 md:p-8">
          <h2 className="text-[24px] font-normal text-ink">Trust marks</h2>
          <p className="mt-2 text-[14px]">
            Find out which accreditations and registrations to look for, and how to check them, before you hire.
          </p>
          <Link href="/advice-trust-marks" className="btn-outline mt-4">Read more</Link>
        </section>
      </div>
    </main>
  );
}
