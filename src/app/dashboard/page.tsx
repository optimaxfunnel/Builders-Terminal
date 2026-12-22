import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";

export default async function MyJobsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser(["CUSTOMER"]);
  const { status } = await searchParams;
  const filter = ["OPEN", "HIRED", "CLOSED"].includes(status ?? "") ? status : undefined;
  const jobs = await prisma.job.findMany({
    where: { customerId: user.id, ...(filter ? { status: filter === "HIRED" ? { in: ["HIRED", "IN_PROGRESS"] } : filter } : {}) },
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      _count: { select: { leads: { where: { interestedAt: { not: null } } } } },
    },
  });

  const tabs = [
    { label: "All", value: undefined },
    { label: "Open", value: "OPEN" },
    { label: "Hired", value: "HIRED" },
    { label: "Closed", value: "CLOSED" },
  ];

  return (
    <div className="card p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-normal text-ink">My Jobs</h2>
        <div className="flex flex-wrap gap-1 text-[13px]">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.value ? `/dashboard?status=${t.value}` : "/dashboard"}
              className={`rounded-[3px] px-3 py-1 ${filter === t.value ? "bg-brand text-white" : "bg-page hover:text-brand"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="py-12 text-center">
          <ClipboardList className="mx-auto h-12 w-12 text-brand-light" />
          <p className="mt-3 text-ink">{filter ? "No jobs with this status." : "You haven't posted any jobs yet."}</p>
          <Link href="/post-job" className="btn-primary mt-4">Post your first job</Link>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {jobs.map((j) => (
            <li key={j.id}>
              <Link href={`/dashboard/jobs/${j.id}`} className="flex flex-col gap-2 py-4 hover:bg-page/60 sm:flex-row sm:items-center sm:justify-between sm:px-2">
                <div>
                  <p className="font-medium text-ink">{j.title}</p>
                  <p className="text-[13px] text-muted">
                    {j.category.name} &middot; {j.postcode} &middot; Posted {fmtDate(j.createdAt)} &middot; Ref {j.reference}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-brand">{j._count.leads} interested</span>
                  <StatusBadge status={j.status === "IN_PROGRESS" ? "HIRED" : j.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
