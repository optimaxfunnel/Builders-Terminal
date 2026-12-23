import Link from "next/link";
import { Fragment } from "react";

const INLINE = /\*\*(.+?)\*\*|\[([^[\]\n]+)\]\((\/(?!\/)[^()\s]*)\)|((?:\+44|\b0)[\d ]{8,12}\d\b)/g;

/** Bold text, links to pages on this site and phone numbers. Everything else stays plain text. */
function inline(text: string, onLink?: () => void): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const m of text.matchAll(INLINE)) {
    const [all, bold, words, href, phone] = m;
    out.push(text.slice(from, m.index));
    if (bold) out.push(<strong key={m.index} className="font-medium text-ink">{inline(bold, onLink)}</strong>);
    else if (href) out.push(<Link key={m.index} href={href} onClick={onLink} className="text-brand-dark underline underline-offset-2">{words}</Link>);
    else out.push(<a key={m.index} href={`tel:${phone.replace(/ /g, "")}`} className="whitespace-nowrap text-brand-dark underline underline-offset-2">{phone}</a>);
    from = m.index + all.length;
  }
  out.push(text.slice(from));
  return out;
}

/** Shows an assistant message: paragraphs and simple lists. Builds elements, never raw HTML. */
export default function ChatText({ text, onLink }: { text: string; onLink?: () => void }) {
  // While an answer is still arriving, hide the ** of bold text that isn't finished yet.
  const last = text.lastIndexOf("**");
  const clean = text.split("**").length % 2 ? text : text.slice(0, last) + text.slice(last + 2);
  const blocks: { type: "p" | "ul" | "ol"; start?: number; lines: string[] }[] = [];
  for (const line of clean.split("\n")) {
    const bullet = line.match(/^\s*[-*•]\s+(.*)/);
    const number = line.match(/^\s*(\d+)[.)]\s+(.*)/);
    const type = bullet ? "ul" : number ? "ol" : "p";
    const block = blocks.at(-1);
    if (!line.trim()) blocks.push({ type: "p", lines: [] });
    else if (block?.type === type && block.lines.length) block.lines.push(bullet?.[1] ?? number?.[2] ?? line);
    else blocks.push({ type, start: number ? Number(number[1]) : undefined, lines: [bullet?.[1] ?? number?.[2] ?? line] });
  }
  return (
    <div className="space-y-2 break-words">
      {blocks.filter((b) => b.lines.length).map((b, i) => {
        if (b.type === "p") return <p key={i}>{b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l, onLink)}</Fragment>)}</p>;
        const items = b.lines.map((l, j) => <li key={j}>{inline(l, onLink)}</li>);
        return b.type === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{items}</ul> : <ol key={i} start={b.start} className="list-decimal space-y-1 pl-5">{items}</ol>;
      })}
    </div>
  );
}
