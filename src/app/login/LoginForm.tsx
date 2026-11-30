"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, loginSchema } from "@/lib/validation";

export default function LoginForm({ next, defaultType }: { next?: string; defaultType: "CUSTOMER" | "TRADESMAN" }) {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", userType: defaultType });
  const { loading, errors, setErrors, message, submit } = useSubmit();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = loginSchema.safeParse(form);
    setErrors(errorsOf(r));
    if (!r.success) return;
    const data = await submit<{ redirect: string }>("/api/auth/login", form);
    if (data) {
      router.push(next ?? data.redirect);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Sign in">
      {message && <Alert>{message}</Alert>}
      <Field label="Email" error={errors.email}>
        {(id, d) => <input id={id} aria-describedby={d} type="email" autoComplete="email" className="form-control" placeholder="For example: david@gmail.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
      </Field>
      <Field label="Password" error={errors.password}>
        {(id, d) => <input id={id} aria-describedby={d} type="password" autoComplete="current-password" className="form-control" placeholder="Enter password here" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
      </Field>
      <Field label="User Type" error={errors.userType}>
        {(id) => (
          <select id={id} className="form-control" value={form.userType} onChange={(e) => setForm({ ...form, userType: e.target.value as "CUSTOMER" | "TRADESMAN" })}>
            <option value="CUSTOMER">User</option>
            <option value="TRADESMAN">Tradesman</option>
          </select>
        )}
      </Field>
      <div className="flex items-center justify-between gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Login"}
        </button>
        <Link href="/password/reset" className="text-[13px] text-brand hover:underline">Forgot your password?</Link>
      </div>
    </form>
  );
}
