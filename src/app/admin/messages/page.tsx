import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate, telHref } from "@/lib/format";
import ActionButton from "@/components/ui/ActionButton";

export default async function AdminMessages() {
  const msgs = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return (
    <div className="card p-5">
      <h2 className="mb-4 text-[20px] font-normal text-ink">Contact messages</h2>
      {msgs.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className={`rounded-[4px] border p-4 text-[14px] ${m.handled ? "border-line opacity-70" : "border-brand-light bg-brand-light/10"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p>
                  <span className="font-medium text-ink">{m.name}</span>{" "}
                  {m.email && <a className="text-brand" href={`mailto:${m.email}`}>{m.email}</a>}
                  {m.email && m.phone && <> &middot; </>}
                  {m.phone && <a className="text-brand" href={telHref(m.phone)}>{m.phone}</a>}
                  <span className="text-muted"> &middot; {fmtDate(m.createdAt)}</span>
                  {m.chatId && <> &middot; <Link className="text-brand" href={`/admin/chats?id=${m.chatId}`}>from a website chat</Link></>}
                </p>
                <ActionButton url={`/api/admin/messages/${m.id}`} method="PATCH" body={{ handled: !m.handled }} className="btn-ghost px-2 py-1 text-[12px]">
                  {m.handled ? "Mark unread" : "Mark handled"}
                </ActionButton>
              </div>
              <p className="mt-2 whitespace-pre-line">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
