"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileText, Loader2, Trash2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

const NEEDS_EXPIRY = ["INSURANCE", "GAS_SAFE"];

export function UploadForm({ types }: { types: { value: string; label: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState(types[0]?.value ?? "ID");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    const errs: Record<string, string> = {};
    if (!file) errs.file = "Choose a file";
    else if (file.size > 8 * 1024 * 1024) errs.file = "Files must be 8 MB or smaller";
    if (NEEDS_EXPIRY.includes(type) && !expiresAt) errs.expiresAt = "Expiry date is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const fd = new FormData();
    fd.set("file", file!);
    fd.set("type", type);
    if (expiresAt) fd.set("expiresAt", expiresAt);
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/tradesman/documents", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setMessage(data.message ?? "Upload failed. Please try again.");
        return;
      }
      toast("success", "Document uploaded");
      if (fileRef.current) fileRef.current.value = "";
      setExpiresAt("");
      router.refresh();
    } catch {
      setMessage("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Upload a document" className="grid gap-x-4 md:grid-cols-2">
      {message && <div className="md:col-span-2"><Alert>{message}</Alert></div>}
      <Field label="Document type" error={errors.type}>
        {(id) => (
          <select id={id} className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        )}
      </Field>
      <Field label={`Expiry date${NEEDS_EXPIRY.includes(type) ? "" : " (if it has one)"}`} error={errors.expiresAt}>
        {(id, d) => <input id={id} aria-describedby={d} type="date" className="form-control" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />}
      </Field>
      <div className="md:col-span-2">
        <Field label="File (PDF, JPG, PNG or WebP, up to 8 MB)" error={errors.file}>
          {(id, d) => <input id={id} aria-describedby={d} ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" className="form-control" />}
        </Field>
        <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Upload</button>
      </div>
    </form>
  );
}

export function RegistrationForm({ gas, elec, initial }: { gas: boolean; elec: boolean; initial: { gasSafeNumber: string; electricalScheme: string; electricalNumber: string } }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const { loading, errors, message, submit } = useSubmit();
  return (
    <form
      aria-label="Registration numbers"
      onSubmit={async (e) => {
        e.preventDefault();
        const body = { ...(gas ? { gasSafeNumber: form.gasSafeNumber } : {}), ...(elec ? { electricalScheme: form.electricalScheme, electricalNumber: form.electricalNumber } : {}) };
        if (await submit("/api/tradesman/documents", body, "PATCH")) {
          toast("success", "Saved");
          router.refresh();
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      {gas && (
        <Field label="Gas Safe registration number" error={errors.gasSafeNumber} hint="We check this on the Gas Safe Register">
          {(id, d) => <input id={id} aria-describedby={d} inputMode="numeric" className="form-control" value={form.gasSafeNumber} onChange={(e) => setForm({ ...form, gasSafeNumber: e.target.value })} />}
        </Field>
      )}
      {elec && (
        <div className="grid gap-x-4 md:grid-cols-2">
          <Field label="Electrical scheme" error={errors.electricalScheme}>
            {(id) => (
              <select id={id} className="form-control" value={form.electricalScheme} onChange={(e) => setForm({ ...form, electricalScheme: e.target.value })}>
                <option value="">Choose…</option>
                <option value="NICEIC">NICEIC</option>
                <option value="NAPIT">NAPIT</option>
                <option value="ELECSA">ELECSA</option>
                <option value="OTHER">Other</option>
              </select>
            )}
          </Field>
          <Field label="Registration number" error={errors.electricalNumber}>
            {(id, d) => <input id={id} aria-describedby={d} className="form-control" value={form.electricalNumber} onChange={(e) => setForm({ ...form, electricalNumber: e.target.value })} />}
          </Field>
        </div>
      )}
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
    </form>
  );
}

type Doc = { id: string; label: string; fileName: string; status: string; note: string | null; expires: string | null; expired: boolean };
const STATUS: Record<string, string> = { PENDING: "Waiting for review", ACCEPTED: "Accepted", REJECTED: "Not accepted" };

export function DocumentList({ docs }: { docs: Doc[] }) {
  const router = useRouter();
  const { submit } = useSubmit();
  if (!docs.length) return <p className="text-[14px] text-muted">You haven&apos;t uploaded any documents yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-[14px]">
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 h-5 w-5 text-brand" />
            <div>
              <a href={`/api/documents/${d.id}`} target="_blank" rel="noopener" className="font-medium text-ink hover:text-brand">{d.label}</a>
              <p className="text-muted">
                {d.fileName}
                {d.expires && <> · {d.expired ? <span className="text-danger">expired {d.expires}</span> : <>expires {d.expires}</>}</>}
              </p>
              {d.status === "REJECTED" && d.note && <p className="text-danger">{d.note}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={d.status === "ACCEPTED" ? "text-success" : d.status === "REJECTED" ? "text-danger" : "text-muted"}>{STATUS[d.status] ?? d.status}</span>
            {d.status !== "ACCEPTED" && (
              <button
                type="button"
                aria-label={`Remove ${d.label}`}
                className="text-muted hover:text-danger"
                onClick={async () => {
                  if (await submit(`/api/documents/${d.id}`, {}, "DELETE")) router.refresh();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
