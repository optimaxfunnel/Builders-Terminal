"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

/** Tradesman's public reply to a review. */
export default function ReplyForm({ reviewId, initial }: { reviewId: string; initial: string }) {
  const router = useRouter();
  const toast = useToast();
  const [reply, setReply] = useState(initial);
  const [editing, setEditing] = useState(!initial);
  const { loading, errors, message, submit } = useSubmit();
  if (!editing) {
    return (
      <div className="text-[14px]">
        <p className="text-muted">Your reply:</p>
        <p className="whitespace-pre-line">{initial}</p>
        <button type="button" className="mt-1 text-[13px] text-brand hover:underline" onClick={() => setEditing(true)}>Edit reply</button>
      </div>
    );
  }
  return (
    <form
      aria-label="Reply to review"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit(`/api/reviews/${reviewId}`, { reply }, "PATCH")) {
          toast("success", "Reply posted");
          setEditing(false);
          router.refresh();
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      <label htmlFor={`reply-${reviewId}`} className="mb-1 block text-[14px]">Reply publicly (stay professional and stick to the facts)</label>
      <textarea id={`reply-${reviewId}`} className="form-control min-h-[80px]" maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} />
      {errors.reply && <p className="text-[13px] text-danger">{errors.reply}</p>}
      <button className="btn-outline mt-2" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Post reply</button>
    </form>
  );
}
