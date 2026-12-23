"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import type { ChatEvent } from "@/lib/assistant";
import ChatText from "./ChatText";

type Msg = { id: string; role: string; text: string };

const SUGGESTIONS = ["How do I post a job?", "How are tradesmen checked?", "How do I join as a tradesman?", "What do tradesmen pay?"];
const OFFLINE = "We couldn't reach the server. Check your connection and try again.";
const small = () => window.matchMedia("(max-width: 639px)").matches;

/** The round chat button and its window. Only added to the page when the assistant is switched on. */
export default function ChatWidget({ maxLength }: { maxLength: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [partial, setPartial] = useState(""); // the answer while it's arriving
  const [status, setStatus] = useState("");
  const [aside, setAside] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const follow = useRef(true); // keep scrolling to the newest text unless the visitor scrolled up

  const add = (role: string, text: string) => setMessages((m) => [...m, { id: crypto.randomUUID(), role, text }]);

  useEffect(() => {
    if (!open || loaded) return;
    fetch("/api/chat")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.messages && setMessages((m) => (m.length ? m : d.messages)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [open, loaded]);

  useEffect(() => {
    if (follow.current && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages, partial, status, open, busy]);

  useEffect(() => {
    if (!open) return;
    if (!small()) input.current?.focus(); // on a phone this would pop the keyboard up over the chat
    else document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hide the round button while a form's own button is underneath it, so it never covers Next or Finish.
  useEffect(() => {
    const check = () => {
      const us = launcher.current?.getBoundingClientRect();
      setAside(!!us && [...document.querySelectorAll("main form button")].some((el) => {
        const b = el.getBoundingClientRect();
        return b.width > 0 && b.left < us.right && b.right > us.left && b.top < us.bottom && b.bottom > us.top;
      }));
    };
    const sizes = new ResizeObserver(check);
    sizes.observe(document.body);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", check);
    };
  }, [path]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy || !loaded) return;
    follow.current = true;
    setBusy(true);
    setDraft("");
    const mine = { id: crypto.randomUUID(), role: "VISITOR", text: question };
    setMessages((m) => [...m, mine]);
    let answer = "";
    let done = false;
    const show = (t: string) => setPartial((answer = t));
    // The question wasn't accepted: put it back in the box so it isn't lost.
    const giveBack = (why: string) => {
      setMessages((m) => m.filter((x) => x.id !== mine.id));
      setDraft(question);
      add("NOTICE", why);
    };
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: question, page: path }) });
      if (!res.ok || !res.body) {
        giveBack((await res.json().catch(() => null))?.message ?? "Something went wrong. Please try again.");
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += chunk.value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const e = JSON.parse(line) as ChatEvent;
          if (e.type === "done") done = true;
          else if (e.type === "status") setStatus(e.text);
          else if (e.type === "notice") add("NOTICE", e.text);
          else {
            setStatus("");
            show(e.type === "text" ? answer + e.text : e.text);
          }
        }
      }
      if (answer) add("ASSISTANT", answer);
      if (!done) add("NOTICE", "The connection was lost before the answer finished. Please try again.");
    } catch {
      if (answer) add("ASSISTANT", answer);
      if (answer) add("NOTICE", OFFLINE);
      else giveBack(OFFLINE);
    } finally {
      setPartial("");
      setStatus("");
      setBusy(false);
      if (!small()) input.current?.focus();
    }
  }

  async function startAgain() {
    await fetch("/api/chat", { method: "DELETE" }).catch(() => {});
    setMessages([]);
    input.current?.focus();
  }

  if (path.startsWith("/admin")) return null;

  const bubble = "max-w-[88%] rounded-[10px] px-3 py-2 text-[14px] leading-[1.5]";
  const theirs = `${bubble} rounded-bl-[2px] bg-page text-body`;
  const empty = loaded && !messages.length && !busy;

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with our assistant"}
        className={`fixed right-4 bottom-4 z-40 grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-navy text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] transition-all hover:bg-brand-dark print:hidden ${aside && !open ? "invisible scale-75 opacity-0" : ""}`}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Chat with the Builders Terminal assistant"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:right-4 sm:bottom-[84px] sm:h-[min(580px,calc(100dvh-104px))] sm:w-[380px] sm:rounded-[8px] sm:shadow-[0_8px_40px_rgba(0,0,0,0.25)]"
        >
          <header className="flex items-center gap-1 bg-navy px-4 py-3 text-white">
            <div className="flex-1">
              <h2 className="text-[16px] leading-tight font-medium">Builders Terminal assistant</h2>
              <p className="text-[12px] text-white/80">Answers written by AI</p>
            </div>
            {messages.length > 0 && (
              <button type="button" onClick={startAgain} disabled={busy} aria-label="Start a new chat" title="Start a new chat" className="grid h-10 w-10 cursor-pointer place-items-center rounded-[4px] hover:bg-white/15 disabled:opacity-50">
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={close} aria-label="Close chat" className="grid h-10 w-10 cursor-pointer place-items-center rounded-[4px] hover:bg-white/15">
              <X className="h-5 w-5" />
            </button>
          </header>

          <div
            ref={list}
            role="log"
            aria-label="Messages"
            aria-busy={busy}
            tabIndex={0}
            onScroll={(e) => {
              const el = e.currentTarget;
              follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            }}
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
          >
            <div className={theirs}>
              <p>Hi! I can answer questions about posting a job, finding a tradesman or joining as one. How can I help?</p>
            </div>
            {empty && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="cursor-pointer rounded-full border border-brand px-3 py-1.5 text-left text-[13px] text-brand-dark hover:bg-brand hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) =>
              m.role === "VISITOR" ? (
                <div key={m.id} className={`${bubble} ml-auto w-fit rounded-br-[2px] bg-brand-dark break-words whitespace-pre-line text-white`}>
                  <span className="sr-only">You: </span>{m.text}
                </div>
              ) : (
                <div key={m.id} className={m.role === "NOTICE" ? `${bubble} border border-star/40 bg-star/10 text-ink` : `${theirs} w-fit`}>
                  <ChatText text={m.text} onLink={() => small() && setOpen(false)} />
                </div>
              ),
            )}
            {partial && <div className={`${theirs} w-fit`}><ChatText text={partial} /></div>}
            {busy && (status || !partial) && (
              <div className={`${theirs} flex w-fit items-center gap-2`} role="status">
                <span className="flex gap-1 py-1.5" aria-hidden="true">
                  {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />)}
                </span>
                <span className={status ? "text-[13px]" : "sr-only"}>{status || "Writing an answer"}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="border-t border-line p-3"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={input}
                rows={1}
                value={draft}
                maxLength={maxLength}
                aria-label="Your message"
                placeholder="Type your question"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(draft);
                  }
                }}
                className="form-control field-sizing-content max-h-28 min-h-11 flex-1 resize-none py-2.5 text-[16px] sm:text-[14px]"
              />
              <button type="submit" disabled={busy || !loaded || !draft.trim()} aria-label="Send" className="btn-primary h-11 w-11 shrink-0 px-0">
                <SendHorizontal className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-[12px] leading-snug text-[#6b6e75]">
              AI can make mistakes. Chats are saved: see our <Link href="/privacy-policy" onClick={() => small() && setOpen(false)} className="underline">privacy notice</Link>.
            </p>
          </form>
        </section>
      )}
    </>
  );
}
