import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, telHref } from "@/lib/format";
import { canReceiveLeads, cardRequired } from "@/lib/tradesman";
import { outward } from "@/lib/jobs";
import StatusBadge from "@/components/ui/StatusBadge";
import RespondForm from "./RespondForm";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["TRADESMAN"]);
  const tp = await prisma.tradesmanProfile.findUnique({ where: { userId: user.id }, include: { documents: true, categories: { include: { category: true } } } });
  const { id } = await params;
  const lead = await prisma.jobLead.findFirst({
    where: { id, tradesmanId: user.tradesman!.id },
    include: { job: { include: { category: true, subCategory: true, customer: true } } },
  });
  if (!lead) notFound();
  const j = lead.job;
  const shortlisted = lead.status === "SHORTLISTED";

  return (
    <div className="space-y-6">
      <Link href="/tradesman" className="inline-flex items-center gap-1 text-[14px] text-brand hover:underline"><ArrowLeft className="h-4 w-4" /> Back to leads</Link>
      <section className="card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-normal text-ink">{j.title}</h2>
            <p className="text-[13px] text-muted">{j.category.name}{j.subCategory ? ` / ${j.subCategory.name}` : ""} &middot; Posted {fmtDate(j.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            {j.status !== "OPEN" && <StatusBadge status={j.status} />}
            <StatusBadge status={lead.status} />
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1 text-[14px]">
          <MapPin className="h-4 w-4 text-brand" /> {shortlisted ? j.postcode : outward(j.postcode)}{j.area ? `, ${j.area}` : ""}
          {lead.distance != null ? ` · ${lead.distance.toFixed(1)} miles from you` : ""}
        </p>
        <p className="mt-3 whitespace-pre-line text-[14px]">{j.description}</p>
      </section>

      {shortlisted ? (
        <section className="card border-l-4 border-success p-5 md:p-6">
          <h3 className="text-[18px] font-normal text-ink">You&apos;ve been shortlisted! Contact the customer:</h3>
          <p className="mt-2 font-medium text-ink">{j.contactName}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-[14px]">
            <a href={telHref(j.contactPhone)} className="flex items-center gap-1 text-brand"><Phone className="h-4 w-4" /> {j.contactPhone}</a>
            <a href={`mailto:${j.customer.email}`} className="flex items-center gap-1 text-brand"><Mail className="h-4 w-4" /> {j.customer.email}</a>
          </div>
        </section>
      ) : j.status === "CLOSED" ? (
        <section className="card p-5 text-[14px] text-muted">The customer has closed this job.</section>
      ) : (
        <section className="card p-5 md:p-6">
          <RespondForm id={lead.id} status={lead.status} initialMessage={lead.message ?? ""} canRespond={canReceiveLeads(tp!, { cardRequired: cardRequired() })} />
        </section>
      )}
    </div>
  );
}
