"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";

// The link only opens this page; signing in needs the button press, so email security scanners
// that open links automatically can't use the link up.
export default function MagicLinkPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const { loading, message, submit } = useSubmit();

  async function signIn() {
    const data = await submit<{ redirect: string }>("/api/auth/magic", { token }, "PUT");
    if (data) {
      router.push(data.redirect);
      router.refresh();
    }
  }

  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[520px]">
        <div className="card p-6 text-center md:p-10">
          <h1 className="mb-4 text-[26px] font-normal text-brand">Sign in to Builders Terminal</h1>
          {message ? (
            <>
              <Alert>{message}</Alert>
              <Link href="/login" className="btn-outline">Back to sign in</Link>
            </>
          ) : (
            <button type="button" className="btn-primary" onClick={signIn} disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Sign me in"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
