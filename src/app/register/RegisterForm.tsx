"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, registerSchema } from "@/lib/validation";

export default function RegisterForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: defaultEmail, password: "", passwordConfirmation: "", acceptTerms: false });
  const { loading, errors, setErrors, message, submit } = useSubmit();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = registerSchema.safeParse(form);
    setErrors(errorsOf(r));
    if (!r.success) return;
    const data = await submit<{ redirect: string }>("/api/auth/register", form);
    if (data) {
      router.push(data.redirect);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Sign up">
      {message && <Alert>{message}</Alert>}
      {defaultEmail && <Alert kind="info">Create a password to track the job you just posted.</Alert>}
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="First Name" error={errors.firstName}>
          {(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="given-name" placeholder="David" value={form.firstName} onChange={set("firstName")} />}
        </Field>
        <Field label="Last Name" error={errors.lastName}>
          {(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="family-name" placeholder="Smith" value={form.lastName} onChange={set("lastName")} />}
        </Field>
      </div>
      <Field label="Email" error={errors.email}>
        {(id, d) => <input id={id} aria-describedby={d} type="email" className="form-control" autoComplete="email" placeholder="For example: david@gmail.com" value={form.email} onChange={set("email")} />}
      </Field>
      <Field label="Password" error={errors.password} hint="At least 8 characters">
        {(id, d) => <input id={id} aria-describedby={d} type="password" className="form-control" autoComplete="new-password" value={form.password} onChange={set("password")} />}
      </Field>
      <Field label="Repeat Password" error={errors.passwordConfirmation}>
        {(id, d) => <input id={id} aria-describedby={d} type="password" className="form-control" autoComplete="new-password" value={form.passwordConfirmation} onChange={set("passwordConfirmation")} />}
      </Field>
      <div className={`mb-4 ${errors.acceptTerms ? "has-error" : ""}`}>
        <label className="flex items-start gap-2 text-[14px]">
          <input type="checkbox" className="mt-1 accent-brand" checked={form.acceptTerms} onChange={set("acceptTerms")} />
          <span>
            I accept the <Link href="/terms" target="_blank" className="text-brand">Terms and Conditions</Link> and{" "}
            <Link href="/privacy-policy" target="_blank" className="text-brand">Privacy Policy</Link>
          </span>
        </label>
        {errors.acceptTerms && <span role="alert" className="field-error">{errors.acceptTerms}</span>}
      </div>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : "Sign Up"}
      </button>
      <p className="mt-4 text-center text-[14px]">
        Already have an account? <Link href="/login" className="text-brand hover:underline">Login here</Link>
      </p>
      <p className="mt-1 text-center text-[14px]">
        Are you a tradesman? <Link href="/register-builder" className="text-brand hover:underline">Apply here</Link>
      </p>
    </form>
  );
}
