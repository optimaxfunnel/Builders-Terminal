"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Field from "@/components/ui/Field";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

/** Express interest (free) or pass on a lead. */
export default function RespondForm({ id, status, canRespond, fee }: { id: string; status: string; canRespond: boolean; fee: string }) {
  const router = useRouter();
  const toast = useToast();
  const [message, setMessage] = useState("");
  const [estimate, setEstimate] = useState("");
  const { loading, errors, message: error, submit } = useSubmit();

  if (!canRespond) {
    return (
      <Alert kind="info">
        Your account isn&apos;t able to respond to leads yet. <Link href="/tradesman" className="font-medium underline">See your to-do list</Link>
      </Alert>
    );
  }

  return (
    <form
      aria-label="Express interest"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit(`/api/leads/${id}/respond`, { action: "INTERESTED", message, estimate })) {
          toast("success", "Interest sent. We'll email you if the customer replies or shortlists you.");
          router.refresh();
        }
      }}
    >
      <h3 className="text-[18px] font-normal text-ink">Interested in this job?</h3>
      <p className="mb-4 text-[14px] text-muted">
        Expressing interest is free. Tell the customer why you&apos;re right for the job. If they shortlist you, we&apos;ll share contact details and charge the {fee} lead fee.
      </p>
      {error && <Alert>{error}</Alert>}
      <Field label="Your message to the customer" error={errors.message} hint="Don't include phone numbers, emails or links: these are shared when you're shortlisted.">
        {(i, d) => <textarea id={i} aria-describedby={d} className="form-control min-h-[120px]" maxLength={1500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="E.g. Hi, I'm a Gas Safe engineer based nearby. I've done lots of similar jobs and could visit this week to take a look." />}
      </Field>
      <Field label="Rough estimate (optional)" error={errors.estimate} hint="E.g. £250-£350, or 'Free quote after a visit'">
        {(i, d) => <input id={i} aria-describedby={d} className="form-control" maxLength={60} value={estimate} onChange={(e) => setEstimate(e.target.value)} />}
      </Field>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Express interest</button>
        {status !== "DECLINED" && (
          <button
            type="button"
            className="btn-ghost"
            disabled={loading}
            onClick={async () => {
              if (await submit(`/api/leads/${id}/respond`, { action: "DECLINED" })) router.push("/tradesman");
            }}
          >
            Not for me
          </button>
        )}
      </div>
    </form>
  );
}
