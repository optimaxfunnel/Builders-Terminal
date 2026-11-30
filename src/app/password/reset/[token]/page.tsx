"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, resetSchema } from "@/lib/validation";

export default function NewPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [form, setForm] = useState({ password: "", passwordConfirmation: "" });
  const { loading, errors, setErrors, message, submit } = useSubmit();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = { ...form, token };
    const r = resetSchema.safeParse(body);
    setErrors(errorsOf(r));
    if (!r.success) return;
    const data = await submit<{ redirect: string }>("/api/auth/reset", body);
    if (data) {
      router.push(data.redirect);
      router.refresh();
    }
  }

  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[520px]">
        <div className="card p-6 md:p-10">
          <h1 className="mb-6 text-[26px] font-normal text-brand">Choose a new password</h1>
          <form onSubmit={onSubmit} noValidate aria-label="New password">
            {message && (
              <Alert>
                {message} <Link href="/password/reset" className="underline">Request a new link</Link>
              </Alert>
            )}
            <Field label="New password" error={errors.password} hint="At least 8 characters">
              {(id, d) => <input id={id} aria-describedby={d} type="password" autoComplete="new-password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
            </Field>
            <Field label="Repeat new password" error={errors.passwordConfirmation}>
              {(id, d) => <input id={id} aria-describedby={d} type="password" autoComplete="new-password" className="form-control" value={form.passwordConfirmation} onChange={(e) => setForm({ ...form, passwordConfirmation: e.target.value })} />}
            </Field>
            <button className="btn-primary" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : "Reset Password"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
