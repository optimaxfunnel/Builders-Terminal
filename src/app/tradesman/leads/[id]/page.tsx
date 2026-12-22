import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, telHref } from "@/lib/format";
import { outward } from "@/lib/jobs";
import { JOB_SIZES, PROPERTY_TYPES, TIMINGS, money } from "@/lib/market";
import { canReceiveLeads, cardRequired } from "@/lib/tradesman";
import StatusBadge from "@/components/ui/StatusBadge";
import JobPhotos from "@/components/market/JobPhotos";
import Chat from "@/components/market/Chat";
import RespondForm from "./RespondForm";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["TRADESMAN"]);
  const tp = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { userId: user.id }, include: { documents: true, categories: { include: { category: true } } } });
  const { id } = await params;
  const lead = await prisma.jobLead.findFirst({
    where: { id, tradesmanId: tp.id },
    include: { job: { include: { category: true, subCategory: true, customer: true, photos: { select: { id: true } } } }, charge: true },
  });
  if (!lead) notFound();
  const j = lead.job;
  const contact = lead.status === "SHORTLISTED" || lead.status === "HIRED";
  const label = (list: readonly { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;
  const canRespond = canReceiveLeads(tp, { cardRequired: cardRequired() });

  return (
    <div className="space-y-6">
      <Link href="/tradesman" className="inline-flex items-center gap-1 text-[14px] text-brand hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to My Leads
      </Link>

      <section className="card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-normal text-ink">{j.title}</h2>
            <p className="text-[13px] text-muted">
              {j.category.name}{j.subCategory ? ` / ${j.subCategory.name}` : ""} &middot; Posted {fmtDate(j.createdAt)} &middot; Ref {j.reference}
            </p>
          </div>
          <StatusBadge status={lead.status} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-brand" /> {contact ? j.postcode : outward(j.postcode)}{j.area ? `, ${j.area}` : ""}{lead.distance != null ? ` (${lead.distance.toFixed(1)} miles)` : ""}</span>
          <span>{label(PROPERTY_TYPES, j.propertyType)}</span>
          <span>{label(TIMINGS, j.timing)}</span>
          <span>{label(JOB_SIZES, j.size)}</span>
        </div>
        <p className="mt-3 whitespace-pre-line text-[14px]">{j.description}</p>
        {j.photos.length > 0 && <div className="mt-4"><JobPhotos jobId={j.id} photoIds={j.photos.map((p) => p.id)} canEdit={false} /></div>}
        <div className="mt-4 rounded-[4px] bg-page px-3 py-2 text-[14px]">
          Lead fee if the customer shortlists you: <strong>{money(lead.charge?.amountPence ?? j.leadFeePence)}</strong>
          {lead.charge ? <> &middot; <StatusBadge status={lead.charge.status} /></> : <span className="text-muted"> (expressing interest is free)</span>}
        </div>
      </section>

      {contact && (
        <section className="card border-l-4 border-success p-5 md:p-6">
          <h3 className="text-[18px] font-normal text-ink">{lead.status === "HIRED" ? "You've been hired! Customer details:" : "You've been shortlisted! Contact the customer:"}</h3>
          <p className="mt-2 font-medium text-ink">{j.contactName}</p>
          <p className="text-[14px]">{j.postcode}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-[14px]">
            <a href={telHref(j.contactPhone)} className="flex items-center gap-1 text-brand"><Phone className="h-4 w-4" /> {j.contactPhone}</a>
            <a href={`mailto:${j.customer.email}`} className="flex items-center gap-1 text-brand"><Mail className="h-4 w-4" /> {j.customer.email}</a>
          </div>
        </section>
      )}

      {(lead.status === "SENT" || lead.status === "DECLINED") && j.status === "OPEN" && (
        <section className="card p-5 md:p-6">
          <RespondForm id={lead.id} status={lead.status} canRespond={canRespond} fee={money(j.leadFeePence)} />
        </section>
      )}
      {lead.status === "SENT" && j.status !== "OPEN" && <section className="card p-5 text-[14px] text-muted">This job is no longer taking interest.</section>}
      {lead.status === "NOT_SELECTED" && <section className="card p-5 text-[14px] text-muted">The customer chose someone else or closed this job.</section>}

      {lead.interestedAt && (
        <section className="card p-5 md:p-6">
          <h3 className="mb-3 text-[18px] font-normal text-ink">Messages with {j.customer.firstName}</h3>
          <Chat
            leadId={lead.id}
            contactShared={contact}
            otherName={j.customer.firstName}
            disabledReason={lead.status === "NOT_SELECTED" || j.status === "CLOSED" ? "This conversation is closed." : undefined}
          />
        </section>
      )}
    </div>
  );
}
