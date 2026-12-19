import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";

export default async function AdminOverview() {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const [jobs, openJobs, jobsWeek, tradesmen, activeSubs, customers, unread, leads, recent] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.job.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.tradesmanProfile.count(),
    prisma.tradesmanProfile.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.jobLead.count(),
    prisma.job.findMany({ take: 8, orderBy: { createdAt: "desc" }, include: { category: true, _count: { select: { leads: true } } } }),
  ]);

  const stats = [
    { label: "Jobs (total)", value: jobs, href: "/admin/jobs" },
    { label: "Open jobs", value: openJobs, href: "/admin/jobs?status=OPEN" },
    { label: "Jobs this week", value: jobsWeek, href: "/admin/jobs" },
    { label: "Leads sent", value: leads, href: "/admin/jobs" },
    { label: "Tradesmen", value: tradesmen, href: "/admin/tradesmen" },
    { label: "Tradesmen to review", value: activeSubs, href: "/admin/tradesmen?status=PENDING_REVIEW" },
    { label: "Customers", value: customers, href: "/admin/customers" },
    { label: "Unread messages", value: unread, href: "/admin/messages" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-4 hover:shadow-lg">
            <p className="text-[28px] font-medium text-ink">{s.value}</p>
            <p className="text-[13px] text-muted">{s.label}</p>
          </Link>
        ))}
      </div>
      <section className="card p-5">
        <h2 className="mb-3 text-[18px] font-normal text-ink">Latest jobs</h2>
        {recent.length === 0 ? (
          <p className="text-[14px] text-muted">No jobs yet.</p>
        ) : (
          <ul className="divide-y divide-line text-[14px]">
            {recent.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span><span className="text-ink">{j.title}</span> <span className="text-muted">&middot; {j.category.name} &middot; {j.postcode} &middot; {fmtDate(j.createdAt)} &middot; {j._count.leads} leads</span></span>
                <StatusBadge status={j.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
