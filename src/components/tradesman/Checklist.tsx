import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import type { CheckItem } from "@/lib/tradesman";
import SubmitForReview from "./SubmitForReview";

/** The sign-up to-do list shown on the tradesman home page until they're approved. */
export default function Checklist({ items, status }: { items: CheckItem[]; status: string }) {
  const done = items.filter((i) => i.done).length;
  const allDone = done === items.length;
  const canSubmit = allDone && (status === "INCOMPLETE" || status === "NEEDS_CHANGES");
  return (
    <section className="card p-5 md:p-6">
      <h2 className="text-[20px] font-normal text-ink">Finish your sign-up</h2>
      <p className="mb-4 text-[14px] text-muted">{done} of {items.length} done. It&apos;s free to join: you only pay a fee for a lead when a customer shortlists you.</p>
      <ol className="space-y-2">
        {items.map((i) => (
          <li key={i.key} className="flex items-start gap-2 text-[15px]">
            {i.done ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-label="Done" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-label="To do" />}
            {i.done ? <span>{i.label}</span> : <Link href={i.href} className="text-brand hover:underline">{i.label}</Link>}
          </li>
        ))}
      </ol>
      {canSubmit && <div className="mt-5"><SubmitForReview /></div>}
      {status === "PENDING_REVIEW" && <p className="mt-5 text-[14px]">✅ Submitted. We&apos;ll review your details and documents and email you, usually within 2 working days.</p>}
    </section>
  );
}
