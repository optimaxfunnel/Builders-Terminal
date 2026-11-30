"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

type Props = { id: string; status: string; initialMessage: string; canRespond: boolean };

export default function RespondForm({ id, status, initialMessage, canRespond }: Props) {
  const [message, setMessage] = useState(initialMessage);
  const { loading, errors, message: err, submit } = useSubmit();
  const router = useRouter();
  const toast = useToast();

  async function respond(action: "INTERESTED" | "DECLINED") {
    if (await submit(`/api/leads/${id}/respond`, { action, message })) {
      toast("success", action === "INTERESTED" ? "Interest sent. We've let the customer know." : "Lead declined");
      router.refresh();
    }
  }

  if (!canRespond) {
    return (
      <Alert kind="info">
        Your membership isn&apos;t active, so you can&apos;t respond to leads. <Link href="/tradesman/billing" className="font-medium underline">Activate membership</Link>
      </Alert>
    );
  }

  return (
    <div>
      <h3 className="mb-1 text-[18px] font-normal text-ink">{status === "INTERESTED" ? "You've registered interest" : "Interested in this job?"}</h3>
      <p className="mb-4 text-[14px] text-muted">
        {status === "INTERESTED"
          ? "The customer can see your message and profile. If they shortlist you, we'll share contact details."
          : "Send the customer a short message. If they shortlist you, you'll get their contact details."}
      </p>
      {err && <Alert>{err}</Alert>}
      <Field label="Message to the customer (optional)" error={errors.message}>
        {(i, d) => (
          <textarea id={i} aria-describedby={d} rows={4} maxLength={1000} className="form-control" placeholder="E.g. I've done lots of similar jobs locally and could visit this week to quote." value={message} onChange={(e) => setMessage(e.target.value)} />
        )}
      </Field>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={loading} onClick={() => respond("INTERESTED")}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {status === "INTERESTED" ? "Update message" : "I'm interested"}
        </button>
        {status !== "DECLINED" && (
          <button type="button" className="btn-ghost" disabled={loading} onClick={() => respond("DECLINED")}>Not for me</button>
        )}
      </div>
    </div>
  );
}
