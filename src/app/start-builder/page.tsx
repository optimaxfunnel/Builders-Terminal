import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MapPin, MousePointerClick, PhoneCall, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "For Tradesmen",
  description: "Get local leads in the trades and area you choose. Free to join; pay only when a customer shortlists you.",
  alternates: { canonical: "/start-builder" },
};

const STEPS = [
  { icon: MousePointerClick, title: "Pick the jobs you want", text: "We only send you leads for the trades you choose and within the distance you're willing to travel. You decide which ones to go for." },
  { icon: Users, title: "Homeowners shortlist", text: "Register interest in a lead with a short message. Homeowners choose who to shortlist based on your profile and what you say." },
  { icon: PhoneCall, title: "Call to arrange a quote", text: "When a customer shortlists you, we share their contact details so you can arrange a visit and quote. That's the only time you pay." },
];

export default function StartBuilderPage() {
  return (
    <main className="bg-page">
      <section className="container-bt grid items-center gap-10 py-14 md:grid-cols-2">
        <div>
          <h1 className="text-[34px] leading-tight font-light text-ink">Your next job is just around the corner</h1>
          <p className="mt-4 text-[15px]">
            There&apos;s plenty of local work, but finding it is easier said than done. On Builders Terminal you choose your
            trades and how far you&apos;ll travel, so every lead you receive is in the area where you want to work.
          </p>
          <Link href="/register-builder" className="btn-success mt-6 px-6 py-2.5">Apply Today</Link>
        </div>
        <div className="card relative overflow-hidden p-6">
          <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: "radial-gradient(#00408e 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
          <div className="relative grid place-items-center py-6 text-brand">
            <div className="relative">
              <span className="absolute -inset-10 rounded-full border-2 border-dashed border-brand/40" />
              <span className="absolute -inset-20 rounded-full border-2 border-dashed border-brand/20" />
              <MapPin className="h-20 w-20" strokeWidth={1.3} />
            </div>
            <p className="relative mt-16 text-center text-[14px] text-body">Leads within <strong className="text-ink">5, 10, 15, 20 or 25+ miles</strong> of your base</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-bt">
          <h2 className="section-title">Only pay for real opportunities</h2>
          <p className="section-sub">
            <strong className="text-ink">Free to join</strong>, no subscription and no contract. Express interest in as many leads as you like for free.
            You only pay a fee when a customer shortlists you and we share their contact details. The fee is shown on each lead before you decide.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-light/30 text-brand">
                  <Icon className="h-8 w-8" />
                </span>
                <h3 className="mt-4 text-[18px] font-medium text-ink">{title}</h3>
                <p className="mt-2 text-[14px]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-bt py-14">
        <div className="card mx-auto grid max-w-[900px] gap-6 p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-[24px] font-normal text-ink">How you pay</h2>
            <ul className="mt-3 space-y-1.5 text-[14px]">
              {["Free to join: no monthly fee, no contract", "Leads only in your chosen trades and travel distance", "Express interest for free; pay only when a customer shortlists you", "The fee for each lead is shown before you express interest", "Checked tradesmen only: ID and insurance (plus Gas Safe or electrical registration where needed)"].map((f) => (
                <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}</li>
              ))}
            </ul>
          </div>
          <div className="text-center">
            <p className="text-[40px] font-medium text-ink">£0<span className="text-[16px] text-muted"> to join</span></p>
            <Link href="/register-builder" className="btn-success mt-2 px-6 py-2.5">Join for free</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
