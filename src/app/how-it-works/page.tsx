import type { Metadata } from "next";
import Link from "next/link";
import AdviceSubnav from "@/components/advice/AdviceSubnav";

export const metadata: Metadata = {
  title: "How it works",
  description: "How Builders Terminal connects homeowners with local tradesmen.",
  alternates: { canonical: "/how-it-works" },
};

const CUSTOMER = [
  ["Post your job", "Tell us what you need in five quick steps. It's free and there's no obligation."],
  ["We find local trades", "Your job goes to tradesmen who do that work and cover your postcode."],
  ["Review interest", "Interested tradesmen register with a short message. You see them in your account."],
  ["Shortlist and talk", "Shortlist the ones you like. We share contact details both ways so you can arrange quotes."],
];
const TRADE = [
  ["Join for free", "Tell us about your business and trades, upload your ID and insurance, and add a card. We check your details before sending leads."],
  ["Get leads", "We email you each matching job in your area. Every lead is in your dashboard too."],
  ["Express interest", "Send the homeowner a short message about why you're right for the job. It's free."],
  ["Get shortlisted", "If they shortlist you, you get their contact details to arrange a quote. That's when the lead fee applies."],
];

function Steps({ title, items, cta }: { title: string; items: string[][]; cta: React.ReactNode }) {
  return (
    <section className="card p-6 md:p-8">
      <h2 className="text-[24px] font-normal text-ink">{title}</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-4">
        {items.map(([h, t], i) => (
          <li key={h}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white">{i + 1}</span>
            <h3 className="mt-3 font-medium text-ink">{h}</h3>
            <p className="mt-1 text-[14px]">{t}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6">{cta}</div>
    </section>
  );
}

export default function HowItWorks() {
  return (
    <main className="bg-page">
      <AdviceSubnav />
      <div className="container-bt space-y-8 py-12">
        <h1 className="section-title">How it works</h1>
        <Steps title="For homeowners" items={CUSTOMER} cta={<Link href="/post-job" className="btn-primary">Post Your Job</Link>} />
        <Steps title="For tradesmen" items={TRADE} cta={<Link href="/start-builder" className="btn-success">Join as a tradesman</Link>} />
      </div>
    </main>
  );
}
