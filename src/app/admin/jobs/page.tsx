import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import SearchBox from "@/components/admin/SearchBox";

export default async function AdminJobs({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const jobs = await prisma.job.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ title: { contains: q } }, { postcode: { contains: q.toUpperCase() } }, { reference: { contains: q.toUpperCase() } }, { contactName: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { category: true, customer: true, leads: { select: { status: true } } },
  });

  return (
    <div className="card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-normal text-ink">Jobs</h2>
        <div className="flex flex-wrap items-center gap-2">
          {["", "OPEN", "IN_PROGRESS", "CLOSED"].map((s) => (
            <Link key={s} href={s ? `/admin/jobs?status=${s}` : "/admin/jobs"} className={`rounded-[3px] px-3 py-1 text-[13px] ${status === s || (!status && !s) ? "bg-brand text-white" : "bg-page"}`}>
              {s ? s.replace("_", " ").toLowerCase() : "all"}
            </Link>
          ))}
          <SearchBox placeholder="Search title, postcode, ref…" />
        </div>
      </div>
      {jobs.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No jobs found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-ink">
                <th className="py-2 pr-3 font-medium">Job</th>
                <th className="py-2 pr-3 font-medium">Customer</th>
                <th className="py-2 pr-3 font-medium">Leads</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="border-b border-line align-top">
                  <td className="py-3 pr-3">
                    <p className="text-ink">{j.title}</p>
                    <p className="text-muted">{j.reference} &middot; {j.category.name} &middot; {j.postcode} &middot; {fmtDate(j.createdAt)}</p>
                    <p className="text-muted">Source: {j.source ?? "post-job"}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p>{j.contactName}</p>
                    <p className="text-muted">{j.customer.email}<br />{j.contactPhone}</p>
                  </td>
                  <td className="py-3 pr-3">
                    {j.leads.length} sent
                    <br />
                    <span className="text-muted">{j.leads.filter((l) => l.status === "INTERESTED" || l.status === "SHORTLISTED").length} interested</span>
                  </td>
                  <td className="py-3 pr-3"><StatusBadge status={j.status} /></td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      <ActionButton url={`/api/admin/jobs/${j.id}/rematch`} className="btn-outline px-2 py-1 text-[12px]" success="Matching re-run">Re-match</ActionButton>
                      {j.status !== "CLOSED" ? (
                        <ActionButton url={`/api/jobs/${j.id}`} method="PATCH" body={{ status: "CLOSED" }} className="btn-ghost px-2 py-1 text-[12px]" success="Closed">Close</ActionButton>
                      ) : (
                        <ActionButton url={`/api/jobs/${j.id}`} method="PATCH" body={{ status: "OPEN" }} className="btn-ghost px-2 py-1 text-[12px]" success="Reopened">Reopen</ActionButton>
                      )}
                      <ActionButton url={`/api/admin/jobs/${j.id}`} method="DELETE" className="btn-danger px-2 py-1 text-[12px]" confirm={`Permanently delete job ${j.reference}? This cannot be undone.`} success="Job deleted">Delete</ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
