import Link from "next/link";
import { Inbox, PartyPopper } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { outward } from "@/lib/jobs";
import StatusBadge from "@/components/ui/StatusBadge";
import Checklist from "@/components/tradesman/Checklist";
import { cardRequired, checklist } from "@/lib/tradesman";
import { JOB_SIZES, TIMINGS, money } from "@/lib/market";

const TABS = [
  { label: "New", value: "SENT" },
  { label: "Interested", value: "INTERESTED" },
  { label: "Shortlisted", value: "SHORTLISTED" },
  { label: "Hired", value: "HIRED" },
  { label: "Not selected", value: "NOT_SELECTED" },
  { label: "Declined", value: "DECLINED" },
  { label: "All", value: "ALL" },
];

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ tab?: string; welcome?: string }> }) {
  const user = await requireUser(["TRADESMAN"]);
  const { tab = "SENT", welcome } = await searchParams;
  const current = TABS.some((t) => t.value === tab) ? tab : "SENT";
  const tid = user.tradesman!.id;
  const tp = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { id: tid }, include: { documents: true, categories: { include: { category: true } } } });
  const showChecklist = tp.status !== "APPROVED" && tp.status !== "SUSPENDED" && tp.status !== "REJECTED";

  const [leads, counts] = await Promise.all([
    prisma.jobLead.findMany({
      where: { tradesmanId: tid, ...(current === "ALL" ? {} : { status: current }), ...(current === "SENT" ? { job: { status: "OPEN" } } : {}) },
      orderBy: [{ lastMessageAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      include: { job: { include: { category: true, subCategory: true } }, _count: { select: { messages: { where: { senderRole: "CUSTOMER", readAt: null } } } } },
    }),
    prisma.jobLead.groupBy({ by: ["status"], where: { tradesmanId: tid }, _count: true }),
  ]);
  const countOf = (s: string) => (s === "ALL" ? counts.reduce((a, c) => a + c._count, 0) : counts.find((c) => c.status === s)?._count ?? 0);

  return (
    <div className="space-y-6">
      {welcome && (
        <div className="card flex items-start gap-3 p-5">
          <PartyPopper className="h-6 w-6 shrink-0 text-brand" />
          <div>
            <p className="font-medium text-ink">Welcome to Builders Terminal!</p>
            <p className="text-[14px]">Your account is created. Finish the steps below, and once we&apos;ve approved you we&apos;ll email you whenever a job matching your trades is posted in your area.</p>
          </div>
        </div>
      )}
      {showChecklist && <Checklist items={checklist(tp, { cardRequired: cardRequired() })} status={tp.status} />}
      <div className="card p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-normal text-ink">My Leads</h2>
          <div className="flex flex-wrap gap-1 text-[13px]">
            {TABS.map((t) => (
              <Link key={t.value} href={`/tradesman?tab=${t.value}`} className={`rounded-[3px] px-3 py-1 ${current === t.value ? "bg-brand text-white" : "bg-page hover:text-brand"}`}>
                {t.label} ({countOf(t.value)})
              </Link>
            ))}
          </div>
        </div>
        {leads.length === 0 ? (
          <div className="py-12 text-center">
            <Inbox className="mx-auto h-12 w-12 text-brand-light" />
            <p className="mt-3 text-ink">No leads here yet.</p>
            <p className="text-[14px] text-muted">New jobs matching your trades and travel distance will appear here and in your inbox.</p>
            <Link href="/tradesman/profile" className="btn-outline mt-4">Review my trades &amp; area</Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {leads.map((l) => (
              <li key={l.id}>
                <Link href={`/tradesman/leads/${l.id}`} className="flex flex-col gap-2 py-4 hover:bg-page/60 sm:flex-row sm:items-center sm:justify-between sm:px-2">
                  <div>
                    <p className="font-medium text-ink">{l.job.title}</p>
                    <p className="text-[13px] text-muted">
                      {l.job.category.name}{l.job.subCategory ? ` / ${l.job.subCategory.name}` : ""} &middot; {outward(l.job.postcode)}
                      {l.distance != null ? ` (${l.distance.toFixed(1)} mi)` : ""} &middot; {fmtDate(l.createdAt)}
                    </p>
                    <p className="text-[13px] text-muted">
                      {JOB_SIZES.find((x) => x.value === l.job.size)?.label} &middot; {TIMINGS.find((x) => x.value === l.job.timing)?.label} &middot; Lead fee if shortlisted: <strong className="text-ink">{money(l.job.leadFeePence)}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {l._count.messages > 0 && <span className="badge bg-danger text-white">{l._count.messages} new</span>}
                    {l.job.status !== "OPEN" && l.status !== "HIRED" && l.status !== "NOT_SELECTED" && <StatusBadge status={l.job.status === "IN_PROGRESS" ? "HIRED" : l.job.status} />}
                    <StatusBadge status={l.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
