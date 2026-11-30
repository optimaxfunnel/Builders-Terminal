"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "./Toast";

type Props = {
  url: string;
  method?: "POST" | "PATCH" | "DELETE";
  body?: unknown;
  confirm?: string;
  success?: string;
  className?: string;
  children: React.ReactNode;
  redirectTo?: string;
};

/** A button that calls a JSON API route, shows a toast and refreshes the page data. */
export default function ActionButton({ url, method = "POST", body, confirm, success, className = "btn-primary", children, redirectTo }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function run() {
    if (confirm && !window.confirm(confirm)) return;
    setBusy(true);
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.redirect) {
          window.location.href = data.redirect;
          return;
        }
        toast("error", data.message ?? "Something went wrong.");
        return;
      }
      if (data.redirect) {
        window.location.href = data.redirect;
        return;
      }
      if (success) toast("success", success);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch {
      toast("error", "We couldn't reach the server.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" onClick={run} disabled={busy} className={className}>
      {busy && <Loader2 className="h-4 w-4 animate-spin" />} {children}
    </button>
  );
}
