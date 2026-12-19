"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export function RejectDocButton({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { loading, submit } = useSubmit();
  return (
    <button
      type="button"
      className="btn-ghost px-2 py-1 text-[12px]"
      disabled={loading}
      onClick={async () => {
        const note = window.prompt("Why isn't this document accepted? The tradesman will see this.");
        if (note === null) return;
        if (await submit(`/api/admin/documents/${id}`, { status: "REJECTED", note }, "PATCH")) {
          toast("success", "Document rejected");
          router.refresh();
        }
      }}
    >
      Reject
    </button>
  );
}

const LABEL: Record<string, string> = {
  APPROVE: "Approve",
  CHANGES: "Ask for changes",
  REJECT: "Reject application",
  SUSPEND: "Suspend",
  REACTIVATE: "Reactivate",
};

export function DecisionForm({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const toast = useToast();
  const [note, setNote] = useState("");
  const { loading, message, errors, submit } = useSubmit();
  const actions =
    status === "APPROVED" ? ["SUSPEND"] :
    status === "SUSPENDED" ? ["REACTIVATE"] :
    status === "REJECTED" ? ["APPROVE", "CHANGES"] :
    ["APPROVE", "CHANGES", "REJECT"];

  async function run(action: string) {
    if ((action === "REJECT" || action === "SUSPEND") && !window.confirm(`${LABEL[action]}? The tradesman will be emailed.`)) return;
    if (await submit(`/api/admin/tradesmen/${id}`, { action, note: note || undefined }, "PATCH")) {
      toast("success", `${LABEL[action]}: done. The tradesman has been emailed.`);
      setNote("");
      router.refresh();
    }
  }

  return (
    <div>
      {message && <Alert>{message}</Alert>}
      <label className="mb-1 block text-[14px]" htmlFor="decision-note">Note to the tradesman (required for changes, rejection or suspension)</label>
      <textarea id="decision-note" className="form-control mb-1 min-h-[80px]" value={note} onChange={(e) => setNote(e.target.value)} />
      {errors.note && <p className="mb-2 text-[13px] text-danger">{errors.note}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a}
            type="button"
            disabled={loading}
            onClick={() => run(a)}
            className={a === "APPROVE" || a === "REACTIVATE" ? "btn-success" : a === "CHANGES" ? "btn-outline" : "btn-danger"}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} {LABEL[a]}
          </button>
        ))}
      </div>
    </div>
  );
}
