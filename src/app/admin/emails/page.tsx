import Link from "next/link";
import { prisma } from "@/lib/db";
import Alert from "@/components/ui/Alert";

export default async function AdminEmails({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const [emails, selected] = await Promise.all([
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, to: true, subject: true, status: true, createdAt: true } }),
    id ? prisma.emailLog.findUnique({ where: { id } }) : null,
  ]);
  const smtp = Boolean(process.env.SMTP_HOST);
  return (
    <div className="card p-5">
      <h2 className="mb-2 text-[20px] font-normal text-ink">Email log</h2>
      {!smtp && <Alert kind="info">SMTP isn&apos;t configured, so emails are stored here instead of being sent. Add SMTP settings to .env to send them.</Alert>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <ul className="max-h-[640px] divide-y divide-line overflow-y-auto text-[13px]">
          {emails.length === 0 && <li className="py-6 text-center text-muted">No emails yet.</li>}
          {emails.map((e) => (
            <li key={e.id}>
              <Link href={`/admin/emails?id=${e.id}`} className={`block px-2 py-2 hover:bg-page ${id === e.id ? "bg-brand-light/20" : ""}`}>
                <p className="truncate text-ink">{e.subject}</p>
                <p className="truncate text-muted">{e.to} &middot; {e.status} &middot; {e.createdAt.toLocaleString("en-GB")}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div>
          {selected ? (
            <>
              <p className="mb-2 text-[13px]">To: <strong>{selected.to}</strong>{selected.error && <span className="text-danger"> &middot; {selected.error}</span>}</p>
              <iframe title="Email preview" sandbox="" srcDoc={selected.html} className="h-[600px] w-full rounded-[4px] border border-line bg-white" />
            </>
          ) : (
            <p className="py-10 text-center text-[14px] text-muted">Select an email to preview it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
