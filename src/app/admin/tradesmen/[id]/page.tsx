import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { DOCUMENT_LABEL, TRADESMAN_STATUS_LABEL, cardRequired, checklist } from "@/lib/tradesman";
import ActionButton from "@/components/ui/ActionButton";
import { DecisionForm, RejectDocButton } from "@/components/admin/TradesmanReview";

const BUSINESS: Record<string, string> = {
  SOLE_TRADER: "Sole trader",
  LIMITED_COMPANY: "Limited company",
  ORDINARY_PARTNERSHIP: "Ordinary partnership",
  LIMITED_PARTNERSHIP: "Limited partnership",
};

export default async function AdminTradesmanReview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await prisma.tradesmanProfile.findUnique({
    where: { id },
    include: { user: true, documents: { orderBy: { createdAt: "desc" } }, categories: { include: { category: true } } },
  });
  if (!t) notFound();
  const items = checklist(t, { cardRequired: cardRequired() });
  const companiesHouse = t.companyNumber ? `https://find-and-update.company-information.service.gov.uk/company/${encodeURIComponent(t.companyNumber)}` : null;

  return (
    <div className="space-y-6">
      <Link href="/admin/tradesmen" className="text-[14px] text-brand hover:underline">← All tradesmen</Link>

      <section className="card p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[22px] font-normal text-ink">
            {t.user.firstName} {t.user.lastName} {t.tradingName && <span className="text-muted">({t.tradingName})</span>}
          </h2>
          <span className="badge bg-page text-ink">{TRADESMAN_STATUS_LABEL[t.status] ?? t.status}</span>
        </div>
        <dl className="grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2">
          <div><dt className="text-muted">Email</dt><dd>{t.user.email} {t.user.emailVerifiedAt ? "✅" : <span className="text-danger">(not confirmed)</span>}</dd></div>
          <div><dt className="text-muted">Phone</dt><dd>{t.user.phone ?? "-"}</dd></div>
          <div><dt className="text-muted">Business</dt><dd>{t.businessType ? BUSINESS[t.businessType] : "-"}{t.registeredCompanyName && ` · ${t.registeredCompanyName}`}</dd></div>
          <div>
            <dt className="text-muted">Company number</dt>
            <dd>{t.companyNumber ?? "-"} {companiesHouse && <a href={companiesHouse} target="_blank" rel="noopener" className="text-brand hover:underline">Check on Companies House</a>}</dd>
          </div>
          <div><dt className="text-muted">Base</dt><dd>{[t.businessAddress, t.town, t.postcode].filter(Boolean).join(", ") || "-"} · {t.maxDistanceMiles >= 25 ? "25+" : t.maxDistanceMiles} miles</dd></div>
          <div><dt className="text-muted">Trades</dt><dd>{t.categories.map((c) => c.category.name).join(", ") || "-"}</dd></div>
          {t.gasSafeNumber && (
            <div><dt className="text-muted">Gas Safe number</dt><dd>{t.gasSafeNumber} <a href="https://www.gassaferegister.co.uk/" target="_blank" rel="noopener" className="text-brand hover:underline">Check register</a></dd></div>
          )}
          {t.electricalNumber && <div><dt className="text-muted">Electrical scheme</dt><dd>{t.electricalScheme} {t.electricalNumber}</dd></div>}
          <div><dt className="text-muted">Card on file</dt><dd>{t.cardLast4 ? `${t.cardBrand} ending ${t.cardLast4}, exp ${t.cardExpMonth}/${t.cardExpYear}` : "No"}</dd></div>
          <div><dt className="text-muted">Dates</dt><dd>Joined {fmtDate(t.createdAt)}{t.submittedAt && ` · submitted ${fmtDate(t.submittedAt)}`}{t.approvedAt && ` · approved ${fmtDate(t.approvedAt)}`}</dd></div>
        </dl>
        {t.description && <p className="mt-4 whitespace-pre-line rounded-[4px] bg-page p-3 text-[14px]">{t.description}</p>}
        {t.reviewNote && <p className="mt-3 text-[14px]"><strong>Last note to tradesman:</strong> {t.reviewNote}</p>}
      </section>

      <section className="card p-5 md:p-6">
        <h3 className="mb-3 text-[18px] font-normal text-ink">Their checklist</h3>
        <ul className="space-y-1 text-[14px]">
          {items.map((i) => <li key={i.key}>{i.done ? "✅" : "⬜"} {i.label}</li>)}
        </ul>
      </section>

      <section className="card p-5 md:p-6">
        <h3 className="mb-3 text-[18px] font-normal text-ink">Documents</h3>
        {t.documents.length === 0 ? (
          <p className="text-[14px] text-muted">No documents uploaded.</p>
        ) : (
          <ul className="divide-y divide-line">
            {t.documents.map((d) => {
              const expired = Boolean(d.expiresAt && d.expiresAt < new Date());
              return (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-[14px]">
                  <div>
                    <a href={`/api/documents/${d.id}`} target="_blank" rel="noopener" className="font-medium text-brand hover:underline">{DOCUMENT_LABEL[d.type] ?? d.type}</a>
                    <p className="text-muted">
                      {d.fileName} · uploaded {fmtDate(d.createdAt)}
                      {d.expiresAt && <> · {expired ? <span className="text-danger">expired {fmtDate(d.expiresAt)}</span> : <>expires {fmtDate(d.expiresAt)}</>}</>}
                    </p>
                    {d.note && <p className="text-danger">{d.note}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={d.status === "ACCEPTED" ? "text-success" : d.status === "REJECTED" ? "text-danger" : "text-muted"}>{d.status.toLowerCase()}</span>
                    {d.status !== "ACCEPTED" && (
                      <ActionButton url={`/api/admin/documents/${d.id}`} method="PATCH" body={{ status: "ACCEPTED" }} className="btn-success px-2 py-1 text-[12px]" success="Document accepted">Accept</ActionButton>
                    )}
                    {d.status !== "REJECTED" && <RejectDocButton id={d.id} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card p-5 md:p-6">
        <h3 className="mb-3 text-[18px] font-normal text-ink">Decision</h3>
        <DecisionForm id={t.id} status={t.status} />
      </section>
    </div>
  );
}
