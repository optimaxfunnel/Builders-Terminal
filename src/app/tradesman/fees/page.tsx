import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { creditBalance, feeTable, money } from "@/lib/market";
import StatusBadge from "@/components/ui/StatusBadge";

export default async function FeesPage() {
  const user = await requireUser(["TRADESMAN"]);
  const tid = user.tradesman!.id;
  const [charges, credit, credits, fees] = await Promise.all([
    prisma.leadCharge.findMany({ where: { tradesmanId: tid }, orderBy: { createdAt: "desc" }, take: 100, include: { lead: { include: { job: true } } } }),
    creditBalance(tid),
    prisma.creditEntry.findMany({ where: { tradesmanId: tid }, orderBy: { createdAt: "desc" }, take: 20 }),
    feeTable(),
  ]);
  const toBill = charges.filter((c) => c.status === "PENDING").reduce((a, c) => a + c.amountPence, 0);
  const unpaid = charges.filter((c) => c.status === "INVOICED" || c.status === "FAILED").reduce((a, c) => a + c.amountPence, 0);

  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6">
        <h2 className="mb-2 text-[20px] font-normal text-ink">Lead fees</h2>
        <p className="text-[14px]">
          You only pay when a customer shortlists you and we share their contact details. Fees are added up and charged to your{" "}
          <Link href="/tradesman/card" className="text-brand hover:underline">saved card</Link> once a week. Refunds, when we give them, are added as credit and used on your next fees.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[4px] bg-page p-3"><p className="text-[13px] text-muted">To be billed this week</p><p className="text-[22px] text-ink">{money(toBill)}</p></div>
          <div className="rounded-[4px] bg-page p-3"><p className="text-[13px] text-muted">Billed, not yet paid</p><p className={`text-[22px] ${unpaid ? "text-danger" : "text-ink"}`}>{money(unpaid)}</p></div>
          <div className="rounded-[4px] bg-page p-3"><p className="text-[13px] text-muted">Account credit</p><p className="text-[22px] text-ink">{money(Math.max(0, credit))}</p></div>
        </div>
        <h3 className="mt-5 mb-2 text-[15px] text-ink">Current lead fees (shown on every lead before you express interest)</h3>
        <ul className="grid gap-1 text-[14px] sm:grid-cols-2">
          {fees.map((f) => <li key={f.value}>{f.label}: <strong>{money(f.fee)}</strong></li>)}
        </ul>
      </section>

      <section className="card p-5 md:p-6">
        <h3 className="mb-3 text-[18px] font-normal text-ink">Fee history</h3>
        {charges.length === 0 ? (
          <p className="text-[14px] text-muted">No lead fees yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {charges.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[14px]">
                <div>
                  <Link href={`/tradesman/leads/${c.leadId}`} className="text-ink hover:text-brand">{c.lead.job.title}</Link>
                  <p className="text-[13px] text-muted">Shortlisted {fmtDate(c.createdAt)} &middot; Ref {c.lead.job.reference}</p>
                </div>
                <div className="flex items-center gap-3"><strong>{money(c.amountPence)}</strong><StatusBadge status={c.status} /></div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {credits.length > 0 && (
        <section className="card p-5 md:p-6">
          <h3 className="mb-3 text-[18px] font-normal text-ink">Credit</h3>
          <ul className="divide-y divide-line text-[14px]">
            {credits.map((c) => (
              <li key={c.id} className="flex justify-between gap-2 py-2"><span>{c.reason} <span className="text-muted">· {fmtDate(c.createdAt)}</span></span><strong>{c.amountPence > 0 ? "+" : ""}{money(c.amountPence)}</strong></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
