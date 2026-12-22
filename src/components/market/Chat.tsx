"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Lock, Send } from "lucide-react";
import Alert from "@/components/ui/Alert";

type Msg = { id: string; senderRole: string; body: string; createdAt: string };

/** On-platform chat for one lead. Refreshes every 10 seconds while open. */
export default function Chat({ leadId, contactShared, otherName, disabledReason }: { leadId: string; contactShared: boolean; otherName: string; disabledReason?: string }) {
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [me, setMe] = useState<string>("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leads/${leadId}/messages`, { cache: "no-store" }).catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    setMessages(data.messages);
    setMe(data.me);
  }, [leadId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10_000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages?.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/leads/${leadId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: text }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message ?? "Message not sent. Please try again.");
        return;
      }
      setText("");
      await load();
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <div className="max-h-[420px] min-h-[120px] space-y-3 overflow-y-auto rounded-[4px] border border-line bg-page p-3" aria-live="polite">
        {messages === null ? (
          <p className="flex items-center gap-2 text-[14px] text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="text-[14px] text-muted">No messages yet.</p>
        ) : (
          messages.map((m) => {
            const mine = m.senderRole === me;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-[8px] px-3 py-2 text-[14px] ${mine ? "bg-brand text-white" : "bg-white text-ink shadow-sm"}`}>
                  <p className="whitespace-pre-line">{m.body}</p>
                  <p className={`mt-1 text-[11px] ${mine ? "text-white/80" : "text-muted"}`}>
                    {mine ? "You" : otherName} · {new Date(m.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
      {!contactShared && (
        <p className="mt-2 flex items-start gap-1 text-[12px] text-muted">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Phone numbers, emails and links can&apos;t be shared until the customer shortlists the tradesman.
        </p>
      )}
      {disabledReason ? (
        <p className="mt-3 text-[14px] text-muted">{disabledReason}</p>
      ) : (
        <form onSubmit={send} className="mt-3" aria-label="Send a message">
          {error && <Alert>{error}</Alert>}
          <label htmlFor={`msg-${leadId}`} className="sr-only">Message</label>
          <textarea id={`msg-${leadId}`} className="form-control min-h-[80px]" placeholder="Write a message…" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
          <button className="btn-primary mt-2" disabled={sending || !text.trim()}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send
          </button>
        </form>
      )}
    </div>
  );
}
