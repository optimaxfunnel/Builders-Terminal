import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { feeTable, money, shortlistLimit } from "@/lib/market";
import { billingEnabled } from "@/lib/billing";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import { FeeSettingsForm, RefundButton } from "@/components/admin/FeeAdmin";

const TABS = ["ALL", "PENDING", "INVOICED", "FAILED", "PAID", "CREDITED"];

export default async function AdminFees({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "ALL" } = await searchParams;
  const current = TABS.includes(status) ? status : "ALL";
  const [fees, limit, charges, totals] = await Promise.all([
    feeTable(),
    shortlistLimit(),
    prisma.leadCharge.findMany({
      where: current === "ALL" ? {} : { status: current },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { tradesman: { include: { user: true } }, lead: { include: { job: true } } },
    }),
    prisma.leadCharge.groupBy({ by: ["status"], _sum: { amountPence: true }, _count: true }),
  ]);
  const sum = (s: string) => totals.find((t) => t.status === s)?._sum.amountPence ?? 0;

  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6">
        <h2 className="mb-1 text-[20px] font-normal text-ink">Lead fees &amp; shortlist limit</h2>
        <p className="mb-4 text-[14px] text-muted">Tradesmen pay the fee for a job when the customer shortlists them. Changes apply to jobs posted from now on.</p>
        <FeeSettingsForm initial={{ fees: Object.fromEntries(fees.map((f) => [f.value, (f.fee / 100).toFixed(2)])), shortlistLimit: String(limit) }} labels={fees.map((f) => ({ value: f.value, label: f.label, hint: f.hint }))} />
      </section>

      <section className="card p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-normal text-ink">Billing</h2>
          <ActionButton url="/api/admin/settings" method="POST" className="btn-outline" confirm="Run billing now? Each tradesman's unbilled lead fees are invoiced and charged to their card." success="Billing run finished">
            Run weekly billing now
          </ActionButton>
        </div>
        {!billingEnabled() && <p className="mb-3 rounded-[4px] bg-star/15 px-3 py-2 text-[14px]">Stripe isn&apos;t connected yet (STRIPE_SECRET_KEY), so fees are recorded but not charged.</p>}
        <div className="grid gap-3 text-[14px] sm:grid-cols-4">
          <div className="rounded-[4px] bg-page p-3"><p className="text-muted">To be billed</p><p className="text-[20px] text-ink">{money(sum("PENDING"))}</p></div>
          <div className="rounded-[4px] bg-page p-3"><p className="text-muted">Invoiced</p><p className="text-[20px] text-ink">{money(sum("INVOICED"))}</p></div>
          <div className="rounded-[4px] bg-page p-3"><p className="text-muted">Failed</p><p className="text-[20px] text-danger">{money(sum("FAILED"))}</p></div>
          <div className="rounded-[4px] bg-page p-3"><p className="text-muted">Paid</p><p className="text-[20px] text-success">{money(sum("PAID"))}</p></div>
        </div>
        <div className="mt-5 mb-3 flex flex-wrap gap-1 text-[13px]">
          {TABS.map((t) => (
            <Link key={t} href={`/admin/fees?status=${t}`} className={`rounded-[3px] px-3 py-1 ${current === t ? "bg-brand text-white" : "bg-page hover:text-brand"}`}>
              {t === "ALL" ? "All" : t.charAt(0) + t.slice(1).toLowerCase()}
            </Link>
          ))}
        </div>
        {charges.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-muted">No lead fees here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {charges.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13px]">
                <div>
                  <p className="text-[14px] text-ink">{c.tradesman.tradingName || `${c.tradesman.user.firstName} ${c.tradesman.user.lastName}`} &middot; {c.lead.job.title}</p>
                  <p className="text-muted">Ref {c.lead.job.reference} &middot; shortlisted {fmtDate(c.createdAt)}{c.stripeInvoiceId && ` · invoice ${c.stripeInvoiceId}`}</p>
                </div>
                <div className="flex items-center gap-2">
                  <strong>{money(c.amountPence)}</strong>
                  <StatusBadge status={c.status} />
                  {c.status !== "CREDITED" && <RefundButton id={c.id} />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
