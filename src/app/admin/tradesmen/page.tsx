import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { TRADESMAN_STATUS_LABEL } from "@/lib/tradesman";
import SearchBox from "@/components/admin/SearchBox";

const TABS = [
  { value: "PENDING_REVIEW", label: "To review" },
  { value: "NEEDS_CHANGES", label: "Changes asked" },
  { value: "INCOMPLETE", label: "Not finished" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "ALL", label: "All" },
];

export default async function AdminTradesmen({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status = "PENDING_REVIEW" } = await searchParams;
  const current = TABS.some((t) => t.value === status) ? status : "PENDING_REVIEW";
  const search = q
    ? {
        OR: [
          { user: { email: { contains: q, mode: "insensitive" as const } } },
          { user: { lastName: { contains: q, mode: "insensitive" as const } } },
          { tradingName: { contains: q, mode: "insensitive" as const } },
          { postcode: { contains: q.toUpperCase() } },
        ],
      }
    : {};
  const [list, counts] = await Promise.all([
    prisma.tradesmanProfile.findMany({
      where: { ...search, ...(current === "ALL" ? {} : { status: current }) },
      orderBy: current === "PENDING_REVIEW" ? { submittedAt: "asc" } : { createdAt: "desc" },
      take: 100,
      include: { user: true, categories: { include: { category: true } }, _count: { select: { documents: true, leads: true } } },
    }),
    prisma.tradesmanProfile.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => (s === "ALL" ? counts.reduce((a, c) => a + c._count, 0) : counts.find((c) => c.status === s)?._count ?? 0);

  return (
    <div className="card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-normal text-ink">Tradesmen</h2>
        <SearchBox placeholder="Search name, email, postcode…" />
      </div>
      <div className="mb-4 flex flex-wrap gap-1 text-[13px]">
        {TABS.map((t) => (
          <Link key={t.value} href={`/admin/tradesmen?status=${t.value}`} className={`rounded-[3px] px-3 py-1 ${current === t.value ? "bg-brand text-white" : "bg-page hover:text-brand"}`}>
            {t.label} ({countOf(t.value)})
          </Link>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No tradesmen here.</p>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/tradesmen/${t.id}`} className="flex flex-col gap-1 py-4 text-[13px] hover:bg-page/60 sm:px-2 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-[15px] text-ink">
                    {t.user.firstName} {t.user.lastName} {t.tradingName && <span className="text-muted">({t.tradingName})</span>}
                  </p>
                  <p className="text-muted">{t.user.email} &middot; {t.postcode ?? "no postcode"} &middot; {t.categories.map((c) => c.category.name).join(", ") || "no trades"}</p>
                  <p className="text-muted">
                    Joined {fmtDate(t.createdAt)}
                    {t.submittedAt && <> &middot; submitted {fmtDate(t.submittedAt)}</>} &middot; {t._count.documents} documents &middot; {t.cardLast4 ? "card on file" : "no card"} &middot; {t._count.leads} leads
                  </p>
                </div>
                <span className="badge bg-page text-ink">{TRADESMAN_STATUS_LABEL[t.status] ?? t.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
