"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, forgotSchema } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const { loading, errors, setErrors, message, submit } = useSubmit();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = forgotSchema.safeParse({ email });
    setErrors(errorsOf(r));
    if (!r.success) return;
    const data = await submit<{ message: string }>("/api/auth/forgot", { email });
    if (data) setSent(data.message);
  }

  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[520px]">
        <div className="card p-6 md:p-10">
          <h1 className="mb-2 text-[26px] font-normal text-brand">Reset Password</h1>
          <p className="mb-6 text-[14px]">Enter your email address and we&apos;ll send you a link to choose a new password.</p>
          {sent ? (
            <Alert kind="success">{sent}</Alert>
          ) : (
            <form onSubmit={onSubmit} noValidate aria-label="Reset password">
              {message && <Alert>{message}</Alert>}
              <Field label="E-Mail Address" error={errors.email}>
                {(id, d) => <input id={id} aria-describedby={d} type="email" autoComplete="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />}
              </Field>
              <button className="btn-primary" disabled={loading}>
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Send Password Reset Link"}
              </button>
            </form>
          )}
          <p className="mt-6 text-[14px]"><Link href="/login" className="text-brand hover:underline">Back to login</Link></p>
        </div>
      </div>
    </main>
  );
}
