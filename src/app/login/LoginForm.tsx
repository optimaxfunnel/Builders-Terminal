"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, loginSchema, magicLinkSchema } from "@/lib/validation";

export default function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "link">("password");
  const [form, setForm] = useState({ email: "", password: "" });
  const [sent, setSent] = useState<string | null>(null);
  const { loading, errors, setErrors, message, submit } = useSubmit();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "link") {
      const r = magicLinkSchema.safeParse({ email: form.email });
      setErrors(errorsOf(r));
      if (!r.success) return;
      const data = await submit<{ message: string }>("/api/auth/magic", { email: form.email });
      if (data) setSent(data.message);
      return;
    }
    const r = loginSchema.safeParse(form);
    setErrors(errorsOf(r));
    if (!r.success) return;
    const data = await submit<{ redirect: string }>("/api/auth/login", form);
    if (data) {
      router.push(next ?? data.redirect);
      router.refresh();
    }
  }

  if (sent) {
    return (
      <div>
        <Alert kind="success">{sent}</Alert>
        <button type="button" className="text-[13px] text-brand hover:underline" onClick={() => { setSent(null); setMode("password"); }}>
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Sign in">
      {message && <Alert>{message}</Alert>}
      <Field label="Email" error={errors.email}>
        {(id, d) => <input id={id} aria-describedby={d} type="email" autoComplete="email" className="form-control" placeholder="For example: david@gmail.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
      </Field>
      {mode === "password" && (
        <Field label="Password" error={errors.password}>
          {(id, d) => <input id={id} aria-describedby={d} type="password" autoComplete="current-password" className="form-control" placeholder="Enter password here" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </Field>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Please wait…</> : mode === "password" ? "Login" : "Email me a sign-in link"}
        </button>
        {mode === "password" && <Link href="/password/reset" className="text-[13px] text-brand hover:underline">Forgot your password?</Link>}
      </div>
      <p className="mt-4 text-[13px]">
        {mode === "password" ? (
          <button type="button" className="text-brand hover:underline" onClick={() => setMode("link")}>No password? Email me a sign-in link instead</button>
        ) : (
          <button type="button" className="text-brand hover:underline" onClick={() => setMode("password")}>Sign in with a password instead</button>
        )}
      </p>
    </form>
  );
}
