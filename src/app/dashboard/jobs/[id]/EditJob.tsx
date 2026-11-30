"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export default function EditJob({ id, title, description }: { id: string; title: string; description: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title, description });
  const { loading, errors, message, submit } = useSubmit();
  const router = useRouter();
  const toast = useToast();

  if (!open) return <button type="button" className="btn-primary" onClick={() => setOpen(true)}>Edit job</button>;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const ok = await submit(`/api/jobs/${id}`, form, "PATCH");
    if (ok) {
      toast("success", "Job updated");
      setOpen(false);
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} className="w-full rounded-[4px] border border-line p-4" aria-label="Edit job">
      {message && <Alert>{message}</Alert>}
      <Field label="Headline" error={errors.title}>
        {(i, d) => <input id={i} aria-describedby={d} className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />}
      </Field>
      <Field label="Description" error={errors.description}>
        {(i, d) => <textarea id={i} aria-describedby={d} rows={5} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />}
      </Field>
      <div className="flex gap-2">
        <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
