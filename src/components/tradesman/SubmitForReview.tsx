"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";

export default function SubmitForReview() {
  const router = useRouter();
  const { loading, message, submit } = useSubmit();
  return (
    <div>
      {message && <Alert>{message}</Alert>}
      <p className="mb-3 text-[14px]">Everything&apos;s ready. By submitting, you confirm your details are true and you agree to our terms and house rules for tradesmen.</p>
      <button
        type="button"
        className="btn-primary"
        disabled={loading}
        onClick={async () => {
          if (await submit("/api/tradesman/submit", {})) router.refresh();
        }}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Submit for review
      </button>
    </div>
  );
}
