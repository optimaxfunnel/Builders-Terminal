import { prisma } from "@/lib/db";
import { effectiveStatus, trialDaysLeft } from "@/lib/billing";
import { fmtDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import SearchBox from "@/components/admin/SearchBox";

export default async function AdminTradesmen({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const list = await prisma.tradesmanProfile.findMany({
    where: q ? { OR: [{ user: { email: { contains: q } } }, { user: { lastName: { contains: q } } }, { tradingName: { contains: q } }, { postcode: { contains: q.toUpperCase() } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: true, categories: { include: { category: true } }, _count: { select: { leads: true } } },
  });

  return (
    <div className="card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-normal text-ink">Tradesmen</h2>
        <SearchBox placeholder="Search name, email, postcode…" />
      </div>
      {list.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No tradesmen found.</p>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((t) => {
            const status = effectiveStatus(t);
            return (
              <li key={t.id} className="flex flex-col gap-3 py-4 text-[13px] lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-[15px] text-ink">
                    {t.user.firstName} {t.user.lastName} {t.tradingName && <span className="text-muted">({t.tradingName})</span>}
                  </p>
                  <p className="text-muted">{t.user.email} &middot; {t.user.phone} &middot; {t.postcode} &middot; {t.maxDistanceMiles >= 25 ? "25+" : t.maxDistanceMiles} mi</p>
                  <p className="text-muted">{t.categories.map((c) => c.category.name).join(", ")}</p>
                  <p className="text-muted">Joined {fmtDate(t.createdAt)} &middot; {t._count.leads} leads{status === "TRIALING" ? ` · ${trialDaysLeft(t.trialEndsAt)} trial days left` : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {!t.active && <span className="badge bg-danger/15 text-danger">Suspended</span>}
                  <StatusBadge status={status} />
                  <ActionButton url={`/api/admin/tradesmen/${t.id}`} method="PATCH" body={{ extendTrialDays: 14 }} className="btn-outline px-2 py-1 text-[12px]" success="Trial extended by 14 days">+14 days trial</ActionButton>
                  {status !== "ACTIVE" ? (
                    <ActionButton url={`/api/admin/tradesmen/${t.id}`} method="PATCH" body={{ subscriptionStatus: "ACTIVE" }} className="btn-success px-2 py-1 text-[12px]" success="Marked as paid member">Mark paid</ActionButton>
                  ) : (
                    <ActionButton url={`/api/admin/tradesmen/${t.id}`} method="PATCH" body={{ subscriptionStatus: "CANCELED" }} className="btn-ghost px-2 py-1 text-[12px]" success="Membership cancelled">Cancel membership</ActionButton>
                  )}
                  <ActionButton url={`/api/admin/tradesmen/${t.id}`} method="PATCH" body={{ active: !t.active }} className={`${t.active ? "btn-danger" : "btn-primary"} px-2 py-1 text-[12px]`} confirm={t.active ? "Suspend this tradesman? They will stop receiving leads." : undefined} success={t.active ? "Suspended" : "Reactivated"}>
                    {t.active ? "Suspend" : "Reactivate"}
                  </ActionButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
