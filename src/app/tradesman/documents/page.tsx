import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { DOCUMENT_LABEL, needsElectrical, needsGasSafe } from "@/lib/tradesman";
import { DocumentList, RegistrationForm, UploadForm } from "@/components/tradesman/DocumentForms";

export default async function DocumentsPage() {
  const user = await requireUser(["TRADESMAN"]);
  const t = await prisma.tradesmanProfile.findUniqueOrThrow({
    where: { userId: user.id },
    include: { documents: { orderBy: { createdAt: "desc" } }, categories: { include: { category: true } } },
  });
  const gas = needsGasSafe(t);
  const elec = needsElectrical(t);
  const types = ["ID", "INSURANCE", ...(gas ? ["GAS_SAFE"] : []), ...(elec ? ["ELECTRICAL"] : []), "QUALIFICATION", "OTHER"];

  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6">
        <h2 className="mb-2 text-[20px] font-normal text-ink">Documents &amp; checks</h2>
        <p className="mb-4 text-[14px]">
          We check every tradesman before sending them jobs. Please upload clear photos or scans. Only our team can see your documents.
        </p>
        <ul className="mb-5 list-disc space-y-1 pl-5 text-[14px]">
          <li><strong>Required:</strong> {DOCUMENT_LABEL.ID}</li>
          <li><strong>Required:</strong> {DOCUMENT_LABEL.INSURANCE}, with its expiry date. Leads pause automatically if it expires.</li>
          {gas && <li><strong>Required for gas work:</strong> your Gas Safe registration number and ID card.</li>}
          {elec && <li><strong>Required for electrical work:</strong> your competent person scheme (NICEIC, NAPIT or ELECSA) number and certificate.</li>}
        </ul>
        <UploadForm types={types.map((v) => ({ value: v, label: DOCUMENT_LABEL[v] }))} />
      </section>

      {(gas || elec) && (
        <section className="card p-5 md:p-6">
          <h2 className="mb-4 text-[20px] font-normal text-ink">Registration numbers</h2>
          <RegistrationForm
            gas={gas}
            elec={elec}
            initial={{ gasSafeNumber: t.gasSafeNumber ?? "", electricalScheme: t.electricalScheme ?? "", electricalNumber: t.electricalNumber ?? "" }}
          />
        </section>
      )}

      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Your uploads</h2>
        <DocumentList
          docs={t.documents.map((d) => ({
            id: d.id,
            label: DOCUMENT_LABEL[d.type] ?? d.type,
            fileName: d.fileName,
            status: d.status,
            note: d.note,
            expires: d.expiresAt ? fmtDate(d.expiresAt) : null,
            expired: Boolean(d.expiresAt && d.expiresAt < new Date()),
          }))}
        />
      </section>
    </div>
  );
}
