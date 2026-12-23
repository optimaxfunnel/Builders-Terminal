import Link from "next/link";
import { answersToday, CHAT_KEEP_DAYS, chatEnabled, currentProblem, dailyLimit, deleteOldChats } from "@/lib/assistant";
import { prisma } from "@/lib/db";
import { getSetting } from "@/lib/market";
import ChatNotesForm from "@/components/admin/ChatNotesForm";
import ChatText from "@/components/chat/ChatText";
import ActionButton from "@/components/ui/ActionButton";
import Alert from "@/components/ui/Alert";

const when = (d: Date) => d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

export default async function AdminChats({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  await deleteOldChats();
  const [chats, selected, notes, today, problem] = await Promise.all([
    prisma.chatConversation.findMany({
      orderBy: { lastMessageAt: "desc" },
      take: 100,
      include: {
        messages: { where: { role: "VISITOR" }, orderBy: { createdAt: "asc" }, take: 1, select: { text: true } },
        _count: { select: { messages: { where: { role: "VISITOR" } }, handovers: true } },
      },
    }),
    id ? prisma.chatConversation.findUnique({ where: { id }, include: { messages: { orderBy: { createdAt: "asc" } }, handovers: true } }) : null,
    getSetting("chat.notes", ""),
    answersToday(),
    currentProblem(),
  ]);

  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6">
        <h2 className="mb-1 text-[20px] font-normal text-ink">Website chats</h2>
        <p className="mb-4 text-[14px] text-muted">
          What visitors asked the AI assistant and how it answered. {today} of {dailyLimit()} answers used in the last 24 hours. Chats are deleted {CHAT_KEEP_DAYS} days after the last message.
        </p>
        {!chatEnabled() && <Alert kind="info">The assistant is switched off, so visitors don&apos;t see the chat button. Add ANTHROPIC_API_KEY in Railway to switch it on.</Alert>}
        {chatEnabled() && problem && <Alert>{when(new Date(problem.at))}: {problem.text}</Alert>}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <ul className="max-h-[600px] divide-y divide-line overflow-y-auto text-[13px]">
            {chats.length === 0 && <li className="py-6 text-center text-muted">No chats yet.</li>}
            {chats.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/chats?id=${c.id}`} aria-current={id === c.id ? "true" : undefined} className={`block px-2 py-2 hover:bg-page ${id === c.id ? "bg-brand-light/20" : ""}`}>
                  <p className="truncate text-ink">{c.messages[0]?.text ?? "No messages"}</p>
                  <p className="text-muted">
                    {when(c.lastMessageAt)} &middot; {c._count.messages} {c._count.messages === 1 ? "question" : "questions"}
                    {c._count.handovers > 0 && <span className="text-navy"> &middot; message for you</span>}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <div>
            {selected ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
                  <span>Started {when(selected.createdAt)}{selected.startPage && ` on ${selected.startPage}`}</span>
                  <ActionButton url={`/api/admin/chats/${selected.id}`} method="DELETE" className="btn-ghost px-2 py-1 text-[12px]" confirm="Delete this chat? This can't be undone." success="Chat deleted" redirectTo="/admin/chats">
                    Delete chat
                  </ActionButton>
                </div>
                {selected.handovers.length > 0 && (
                  <Alert kind="info">The assistant passed on a message from this visitor. <Link href="/admin/messages" className="font-medium underline">See contact messages</Link></Alert>
                )}
                <ol className="max-h-[560px] space-y-3 overflow-y-auto text-[14px]">
                  {selected.messages.map((m) => (
                    <li key={m.id} className={`rounded-[4px] p-3 ${m.role === "VISITOR" ? "bg-brand-light/20" : m.role === "NOTICE" ? "bg-star/10" : "bg-page"}`}>
                      <p className="mb-1 text-[12px] text-muted">
                        {m.role === "VISITOR" ? "Visitor" : m.role === "NOTICE" ? "Automatic notice" : "Assistant"} &middot; {when(m.createdAt)}
                        {m.refused && " · declined by the AI's safety checks"}
                      </p>
                      {m.role === "VISITOR" ? <p className="break-words whitespace-pre-line">{m.text}</p> : <ChatText text={m.text} />}
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="py-10 text-center text-[14px] text-muted">{id ? "That chat has been deleted." : "Select a chat to read it."}</p>
            )}
          </div>
        </div>
      </section>

      <section className="card p-5 md:p-6">
        <h2 className="mb-1 text-[20px] font-normal text-ink">Extra information for the assistant</h2>
        <p className="mb-4 text-[14px] text-muted">
          The assistant already knows the website, the lead fees and the advice articles. Add anything else it should tell people, such as opening hours or holiday closures. It treats what you write here as true and current, so remove it when it no longer applies.
        </p>
        <ChatNotesForm initial={notes} />
      </section>
    </div>
  );
}
