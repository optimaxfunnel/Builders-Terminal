"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export function EmailStatus({ email, verified }: { email: string; verified: boolean }) {
  const { loading, message, submit } = useSubmit();
  const [sent, setSent] = useState<string | null>(null);
  if (verified) return <p className="text-[14px]">✅ <strong>{email}</strong> is confirmed.</p>;
  return (
    <div>
      {message && <Alert>{message}</Alert>}
      {sent ? (
        <Alert kind="success">{sent}</Alert>
      ) : (
        <>
          <p className="mb-3 text-[14px]">Please confirm <strong>{email}</strong>. Check your inbox for our link.</p>
          <button
            type="button"
            className="btn-outline"
            disabled={loading}
            onClick={async () => {
              const d = await submit<{ message: string }>("/api/auth/verify", {});
              if (d) setSent(d.message);
            }}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Resend confirmation email
          </button>
        </>
      )}
    </div>
  );
}

export function EmailPrefs({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const { submit } = useSubmit();
  const toast = useToast();
  return (
    <label className="flex items-start gap-2 text-[14px]">
      <input
        type="checkbox"
        className="mt-1"
        checked={on}
        onChange={async (e) => {
          const v = e.target.checked;
          setOn(v);
          if (await submit("/api/account/security", { marketingOptIn: v }, "PATCH")) toast("success", "Preferences saved");
          else setOn(!v);
        }}
      />
      <span>Send me occasional news and offers from Builders Terminal. (Emails about your jobs and account are always sent.)</span>
    </label>
  );
}

export function SignOutEverywhere() {
  const { loading, submit } = useSubmit();
  const toast = useToast();
  return (
    <button
      type="button"
      className="btn-outline"
      disabled={loading}
      onClick={async () => {
        const d = await submit<{ message: string }>("/api/account/security", {});
        if (d) toast("success", d.message);
      }}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />} Log out of all other devices
    </button>
  );
}

export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ password: "", confirm: "" });
  const { loading, errors, message, submit } = useSubmit();
  if (!open) {
    return (
      <button type="button" className="text-[14px] text-danger hover:underline" onClick={() => setOpen(true)}>
        Close my account…
      </button>
    );
  }
  return (
    <form
      aria-label="Close my account"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = await submit<{ redirect: string }>("/api/account/security", form, "DELETE");
        if (d) {
          router.push(d.redirect);
          router.refresh();
        }
      }}
    >
      <Alert>This removes your name, email, phone and any uploaded documents. It can&apos;t be undone.</Alert>
      {message && <Alert>{message}</Alert>}
      {hasPassword && (
        <Field label="Your password" error={errors.password}>
          {(i, d) => <input id={i} aria-describedby={d} type="password" autoComplete="current-password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </Field>
      )}
      <Field label='Type DELETE to confirm' error={errors.confirm}>
        {(i, d) => <input id={i} aria-describedby={d} className="form-control" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />}
      </Field>
      <div className="flex gap-2">
        <button className="btn-primary !bg-danger" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Close my account</button>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
