import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { telHref } from "@/lib/format";
import { ratingsFor, shortlistLimit } from "@/lib/market";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import Stars from "@/components/market/Stars";
import Chat from "@/components/market/Chat";

/** Customer's conversation with one interested tradesman. */
export default async function CustomerConversationPage({ params }: { params: Promise<{ id: string; leadId: string }> }) {
  const user = await requireUser(["CUSTOMER"]);
  const { id, leadId } = await params;
  const lead = await prisma.jobLead.findFirst({
    where: { id: leadId, jobId: id, job: { customerId: user.id } },
    include: { job: true, tradesman: { include: { user: true, categories: { include: { category: true } } } } },
  });
  if (!lead || !lead.interestedAt) notFound();
  const t = lead.tradesman;
  const name = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
  const rating = (await ratingsFor([t.id])).get(t.id) ?? { avg: 0, count: 0 };
  const contact = lead.status === "SHORTLISTED" || lead.status === "HIRED";
  const open = lead.job.status === "OPEN";
  const limit = await shortlistLimit();
  const shortlisted = await prisma.jobLead.count({ where: { jobId: id, status: { in: ["SHORTLISTED", "HIRED"] } } });

  return (
    <div className="space-y-6">
      <Link href={`/dashboard/jobs/${id}`} className="inline-flex items-center gap-1 text-[14px] text-brand hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to {lead.job.title}
      </Link>
      <section className="card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-normal text-ink">{name}</h2>
            <Stars avg={rating.avg} count={rating.count} />
            <p className="text-[13px] text-muted">{t.categories.map((c) => c.category.name).join(", ")}{lead.distance != null ? ` · ${lead.distance.toFixed(1)} miles away` : ""}</p>
          </div>
          <StatusBadge status={lead.status} />
        </div>
        {lead.estimate && <p className="mt-3 text-[14px]">Rough estimate: <strong>{lead.estimate}</strong></p>}
        {contact && (
          <div className="mt-3 flex flex-wrap gap-4 rounded-[3px] bg-success/10 px-3 py-2 text-[14px]">
            <a href={telHref(t.user.phone)} className="flex items-center gap-1 text-ink"><Phone className="h-4 w-4 text-success" /> {t.user.phone}</a>
            <a href={`mailto:${t.user.email}`} className="flex items-center gap-1 text-ink"><Mail className="h-4 w-4 text-success" /> {t.user.email}</a>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/trades/${t.id}`} className="btn-outline">Profile &amp; reviews</Link>
          {open && lead.status === "INTERESTED" && shortlisted < limit && (
            <ActionButton url={`/api/leads/${lead.id}/shortlist`} confirm={`Shortlist ${name}? We'll share your phone number and email with them, and theirs with you.`} success="Shortlisted! You can now contact each other.">
              Shortlist &amp; swap contact details
            </ActionButton>
          )}
          {open && lead.status === "SHORTLISTED" && (
            <ActionButton url={`/api/leads/${lead.id}/hire`} className="btn-success" confirm={`Hire ${name} for this job?`} success="Marked as hired">
              Mark as hired
            </ActionButton>
          )}
        </div>
      </section>
      <section className="card p-5 md:p-6">
        <h3 className="mb-3 text-[18px] font-normal text-ink">Messages</h3>
        <Chat
          leadId={lead.id}
          contactShared={contact}
          otherName={name}
          disabledReason={lead.status === "NOT_SELECTED" || lead.job.status === "CLOSED" ? "This conversation is closed." : undefined}
        />
      </section>
    </div>
  );
}
