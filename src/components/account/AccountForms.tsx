"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export function DetailsForm({ initial, email }: { initial: { firstName: string; lastName: string; phone: string }; email: string }) {
  const [form, setForm] = useState(initial);
  const { loading, errors, message, submit } = useSubmit();
  const toast = useToast();
  const router = useRouter();
  return (
    <form
      aria-label="Your details"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit("/api/account", form, "PATCH")) {
          toast("success", "Details saved");
          router.refresh();
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="First name" error={errors.firstName}>{(i, d) => <input id={i} aria-describedby={d} className="form-control" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />}</Field>
        <Field label="Last name" error={errors.lastName}>{(i, d) => <input id={i} aria-describedby={d} className="form-control" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />}</Field>
      </div>
      <Field label="Email" hint="Contact us if you need to change your email address.">{(i, d) => <input id={i} aria-describedby={d} className="form-control bg-page" value={email} readOnly />}</Field>
      <Field label="Phone" error={errors.phone}>{(i, d) => <input id={i} aria-describedby={d} type="tel" className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />}</Field>
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save details</button>
    </form>
  );
}

export function PasswordForm({ hasPassword = true }: { hasPassword?: boolean }) {
  const empty = { currentPassword: "", password: "", passwordConfirmation: "" };
  const [form, setForm] = useState(empty);
  const [has, setHas] = useState(hasPassword);
  const { loading, errors, message, submit } = useSubmit();
  const toast = useToast();
  return (
    <form
      aria-label={has ? "Change password" : "Set a password"}
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit("/api/account/password", form)) {
          toast("success", has ? "Password changed" : "Password set");
          setForm(empty);
          setHas(true);
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      {!has && <p className="mb-4 text-[14px]">You haven&apos;t set a password yet. Choose one so you can sign in without an emailed link.</p>}
      {has && <Field label="Current password" error={errors.currentPassword}>{(i, d) => <input id={i} aria-describedby={d} type="password" autoComplete="current-password" className="form-control" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />}</Field>}
      <Field label="New password" error={errors.password}>{(i, d) => <input id={i} aria-describedby={d} type="password" autoComplete="new-password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}</Field>
      <Field label="Repeat new password" error={errors.passwordConfirmation}>{(i, d) => <input id={i} aria-describedby={d} type="password" autoComplete="new-password" className="form-control" value={form.passwordConfirmation} onChange={(e) => setForm({ ...form, passwordConfirmation: e.target.value })} />}</Field>
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} {has ? "Change password" : "Set password"}</button>
    </form>
  );
}
