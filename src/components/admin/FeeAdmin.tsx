"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Field from "@/components/ui/Field";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export function FeeSettingsForm({ initial, labels }: { initial: { fees: Record<string, string>; shortlistLimit: string }; labels: { value: string; label: string; hint: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const { loading, message, submit } = useSubmit();
  return (
    <form
      aria-label="Lead fee settings"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit("/api/admin/settings", form, "PUT")) {
          toast("success", "Settings saved");
          router.refresh();
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      <div className="grid gap-x-4 sm:grid-cols-2">
        {labels.map((l) => (
          <Field key={l.value} label={`${l.label} (£)`} hint={l.hint}>
            {(id, d) => (
              <input
                id={id}
                aria-describedby={d}
                type="number"
                min="0"
                step="0.5"
                className="form-control"
                value={form.fees[l.value]}
                onChange={(e) => setForm({ ...form, fees: { ...form.fees, [l.value]: e.target.value } })}
              />
            )}
          </Field>
        ))}
        <Field label="Shortlist limit per job" hint="How many tradesmen a customer can shortlist">
          {(id, d) => <input id={id} aria-describedby={d} type="number" min="1" max="10" className="form-control" value={form.shortlistLimit} onChange={(e) => setForm({ ...form, shortlistLimit: e.target.value })} />}
        </Field>
      </div>
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
    </form>
  );
}

export function RefundButton({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { loading, submit } = useSubmit();
  return (
    <button
      type="button"
      className="btn-ghost px-2 py-1 text-[12px]"
      disabled={loading}
      onClick={async () => {
        const reason = window.prompt("Reason for the refund (the tradesman will see this):");
        if (!reason) return;
        if (await submit(`/api/admin/charges/${id}`, { reason })) {
          toast("success", "Refunded as account credit");
          router.refresh();
        }
      }}
    >
      Refund as credit
    </button>
  );
}
