import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, MessageSquare, Phone, Trophy, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, telHref } from "@/lib/format";
import { JOB_SIZES, PROPERTY_TYPES, TIMINGS, rankInterested, shortlistLimit } from "@/lib/market";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import Stars from "@/components/market/Stars";
import JobPhotos from "@/components/market/JobPhotos";
import ReviewForm from "@/components/market/ReviewForm";
import EditJob from "./EditJob";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["CUSTOMER"]);
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: { id, customerId: user.id },
    include: {
      category: true,
      subCategory: true,
      photos: { select: { id: true }, orderBy: { createdAt: "asc" } },
      review: true,
      leads: {
        where: { status: { in: ["INTERESTED", "SHORTLISTED", "HIRED", "NOT_SELECTED"] }, interestedAt: { not: null } },
        include: {
          tradesman: { include: { user: true, categories: { include: { category: true } } } },
          _count: { select: { messages: { where: { senderRole: "TRADESMAN", readAt: null } } } },
        },
      },
      _count: { select: { leads: true } },
    },
  });
  if (!job) notFound();

  const ranked = await rankInterested(job.leads);
  const limit = await shortlistLimit();
  const shortlisted = job.leads.filter((l) => l.status === "SHORTLISTED" || l.status === "HIRED").length;
  const hired = job.leads.find((l) => l.status === "HIRED");
  const open = job.status === "OPEN";
  const label = (list: readonly { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;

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
          <StatusBadge status={job.status === "IN_PROGRESS" ? "HIRED" : job.status} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-brand" /> {job.postcode}{job.area ? `, ${job.area}` : ""}</span>
          <span>{label(PROPERTY_TYPES, job.propertyType)}</span>
          <span>{label(TIMINGS, job.timing)}</span>
          <span>{label(JOB_SIZES, job.size)}</span>
        </div>
        <p className="mt-3 whitespace-pre-line text-[14px]">{job.description}</p>
        <div className="mt-4">
          <h3 className="mb-2 text-[15px] text-ink">Photos</h3>
          <JobPhotos jobId={job.id} photoIds={job.photos.map((p) => p.id)} canEdit={job.status !== "CLOSED"} />
        </div>
        <p className="mt-4 text-[13px] text-muted">Sent to {job._count.leads} local tradesm{job._count.leads === 1 ? "an" : "en"} who do this work in your area.</p>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          {open && <EditJob id={job.id} title={job.title} description={job.description} />}
          {open ? (
            <ActionButton url={`/api/jobs/${job.id}`} method="PATCH" body={{ status: "CLOSED" }} className="btn-ghost" confirm="Close this job? Tradesmen will no longer be able to express interest." success="Job closed">
              Close job
            </ActionButton>
          ) : job.status === "CLOSED" && !job.hiredLeadId ? (
            <ActionButton url={`/api/jobs/${job.id}`} method="PATCH" body={{ status: "OPEN" }} className="btn-outline" success="Job reopened">
              Reopen job
            </ActionButton>
          ) : null}
        </div>
      </section>

      {hired && (
        <section className="card p-5 md:p-6">
          <h3 className="mb-3 flex items-center gap-2 text-[18px] font-normal text-ink"><Trophy className="h-5 w-5 text-star" /> {job.review ? "Your review" : "Leave a review"}</h3>
          <ReviewForm
            jobId={job.id}
            tradesmanName={hired.tradesman.tradingName || `${hired.tradesman.user.firstName} ${hired.tradesman.user.lastName}`}
            initial={job.review ? { rating: job.review.rating, body: job.review.body } : undefined}
          />
        </section>
      )}

      <section className="card p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-[18px] font-normal text-ink"><Users className="h-5 w-5 text-brand" /> Interested tradesmen</h3>
          {open && <span className="text-[13px] text-muted">Shortlisted {shortlisted} of {limit}</span>}
        </div>
        {open && ranked.length > 0 && (
          <p className="mb-4 rounded-[4px] bg-page px-3 py-2 text-[13px]">
            Read their profiles and reviews and chat with them here. When you&apos;re happy, <strong>shortlist</strong> up to {limit} to swap phone numbers and arrange quotes. Once you&apos;ve chosen, mark them as <strong>hired</strong>.
          </p>
        )}
        {ranked.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-muted">
            {open ? "No one has expressed interest yet. We'll email you as soon as a tradesman does." : "No tradesmen expressed interest in this job."}
          </p>
        ) : (
          <ul className="space-y-4">
            {ranked.map((l) => {
              const t = l.tradesman;
              const name = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
              const unread = l._count.messages;
              const contact = l.status === "SHORTLISTED" || l.status === "HIRED";
              return (
                <li key={l.id} className={`rounded-[4px] border p-4 ${l.status === "HIRED" ? "border-success" : "border-line"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link href={`/trades/${t.id}`} className="font-medium text-ink hover:text-brand">{name}</Link>
                      <div><Stars avg={l.rating.avg} count={l.rating.count} /></div>
                      <p className="text-[13px] text-muted">
                        {t.categories.map((c) => c.category.name).join(", ")}
                        {l.distance != null ? ` · ${l.distance.toFixed(1)} miles away` : ""}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                  </div>
                  {l.message && <blockquote className="mt-3 border-l-4 border-brand-light bg-page px-3 py-2 text-[14px] italic">&ldquo;{l.message}&rdquo;</blockquote>}
                  {l.estimate && <p className="mt-2 text-[14px]">Rough estimate: <strong>{l.estimate}</strong></p>}
                  {contact && (
                    <div className="mt-3 flex flex-wrap gap-4 rounded-[3px] bg-success/10 px-3 py-2 text-[14px]">
                      <a href={telHref(t.user.phone)} className="flex items-center gap-1 text-ink"><Phone className="h-4 w-4 text-success" /> {t.user.phone}</a>
                      <a href={`mailto:${t.user.email}`} className="flex items-center gap-1 text-ink"><Mail className="h-4 w-4 text-success" /> {t.user.email}</a>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link href={`/dashboard/jobs/${job.id}/t/${l.id}`} className="btn-outline">
                      <MessageSquare className="h-4 w-4" /> Messages{unread ? ` (${unread} new)` : ""}
                    </Link>
                    <Link href={`/trades/${t.id}`} className="btn-ghost">Profile &amp; reviews</Link>
                    {open && l.status === "INTERESTED" && shortlisted < limit && (
                      <ActionButton
                        url={`/api/leads/${l.id}/shortlist`}
                        confirm={`Shortlist ${name}? We'll share your phone number and email with them, and theirs with you.`}
                        success="Shortlisted! You can now contact each other."
                      >
                        Shortlist
                      </ActionButton>
                    )}
                    {open && l.status === "SHORTLISTED" && (
                      <ActionButton url={`/api/leads/${l.id}/hire`} className="btn-success" confirm={`Hire ${name} for this job? Other tradesmen will be told you've chosen someone.`} success="Marked as hired">
                        Mark as hired
                      </ActionButton>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
