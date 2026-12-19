"use client";

import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";

export default function AddCardButton({ label }: { label: string }) {
  const { loading, message, submit } = useSubmit();
  return (
    <div>
      {message && <Alert>{message}</Alert>}
      <button
        type="button"
        className="btn-primary"
        disabled={loading}
        onClick={async () => {
          const d = await submit<{ url: string }>("/api/tradesman/card", {});
          if (d?.url) window.location.href = d.url;
        }}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} {label}
      </button>
    </div>
  );
}
