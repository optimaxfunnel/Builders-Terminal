import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, telHref } from "@/lib/format";
import { BUSINESS_TYPES } from "@/data/categories";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import EditJob from "./EditJob";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["CUSTOMER"]);
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: { id, customerId: user.id },
    include: {
      category: true,
      subCategory: true,
      leads: {
        where: { status: { in: ["INTERESTED", "SHORTLISTED"] } },
        orderBy: { updatedAt: "desc" },
        include: { tradesman: { include: { user: true, categories: { include: { category: true } } } } },
      },
      _count: { select: { leads: true } },
    },
  });
  if (!job) notFound();

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-[14px] text-brand hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to My Jobs
      </Link>

      <section className="card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-normal text-ink">{job.title}</h2>
            <p className="text-[13px] text-muted">
              Ref {job.reference} &middot; {job.category.name}
              {job.subCategory ? ` / ${job.subCategory.name}` : ""} &middot; Posted {fmtDate(job.createdAt)}
            </p>
          </div>
          <StatusBadge status={job.status} />
        </div>
        <p className="mt-3 flex items-center gap-1 text-[14px]"><MapPin className="h-4 w-4 text-brand" /> {job.postcode}{job.area ? `, ${job.area}` : ""}</p>
        <p className="mt-3 whitespace-pre-line text-[14px]">{job.description}</p>
        <p className="mt-3 text-[13px] text-muted">Sent to {job._count.leads} local tradesm{job._count.leads === 1 ? "an" : "en"}.</p>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          <EditJob id={job.id} title={job.title} description={job.description} />
          {job.status !== "IN_PROGRESS" && job.status !== "CLOSED" && (
            <ActionButton url={`/api/jobs/${job.id}`} method="PATCH" body={{ status: "IN_PROGRESS" }} className="btn-outline" success="Marked as in progress">
              Mark as in progress
            </ActionButton>
          )}
          {job.status !== "CLOSED" ? (
            <ActionButton url={`/api/jobs/${job.id}`} method="PATCH" body={{ status: "CLOSED" }} className="btn-ghost" confirm="Close this job? Tradesmen will no longer see it." success="Job closed">
              Close job
            </ActionButton>
          ) : (
            <ActionButton url={`/api/jobs/${job.id}`} method="PATCH" body={{ status: "OPEN" }} className="btn-outline" success="Job reopened">
              Reopen job
            </ActionButton>
          )}
        </div>
      </section>

      <section className="card p-5 md:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-[18px] font-normal text-ink"><Users className="h-5 w-5 text-brand" /> Interested tradesmen</h3>
        {job.leads.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-muted">
            No one has registered interest yet. We&apos;ll email you as soon as a tradesman does.
          </p>
        ) : (
          <ul className="space-y-4">
            {job.leads.map((l) => {
              const t = l.tradesman;
              const name = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
              return (
                <li key={l.id} className="rounded-[4px] border border-line p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-ink">{name}</p>
                      <p className="text-[13px] text-muted">
                        {BUSINESS_TYPES.find((b) => b.value === t.businessType)?.label}
                        {t.town ? ` · ${t.town}` : ""}
                        {l.distance != null ? ` · ${l.distance.toFixed(1)} miles away` : ""}
                      </p>
                      <p className="mt-1 text-[12px] text-muted">{t.categories.map((c) => c.category.name).join(", ")}</p>
                    </div>
                    <StatusBadge status={l.status} />
                  </div>
                  {l.message && <blockquote className="mt-3 border-l-4 border-brand-light bg-page px-3 py-2 text-[14px] italic">&ldquo;{l.message}&rdquo;</blockquote>}
                  {t.description && <p className="mt-2 text-[13px]">{t.description}</p>}
                  {l.status === "SHORTLISTED" ? (
                    <div className="mt-3 flex flex-wrap gap-4 rounded-[3px] bg-success/10 px-3 py-2 text-[14px]">
                      <a href={telHref(t.user.phone)} className="flex items-center gap-1 text-ink"><Phone className="h-4 w-4 text-success" /> {t.user.phone}</a>
                      <a href={`mailto:${t.user.email}`} className="flex items-center gap-1 text-ink"><Mail className="h-4 w-4 text-success" /> {t.user.email}</a>
                    </div>
                  ) : (
                    job.status !== "CLOSED" && (
                      <div className="mt-3">
                        <ActionButton url={`/api/leads/${l.id}/shortlist`} success="Shortlisted! You can now contact each other.">
                          Shortlist &amp; share contact details
                        </ActionButton>
                      </div>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
