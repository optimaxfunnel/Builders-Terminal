"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import Alert from "@/components/ui/Alert";

/** Job photo gallery. Owners can add (up to 8) and remove photos. */
export default function JobPhotos({ jobId, photoIds, canEdit }: { jobId: string; photoIds: string[]; canEdit: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.set("file", f);
      const res = await fetch(`/api/jobs/${jobId}/photos`, { method: "POST", body: fd }).catch(() => null);
      if (!res?.ok) {
        const d = await res?.json().catch(() => ({}));
        setError(d?.message ?? "A photo couldn't be uploaded.");
        break;
      }
    }
    if (input.current) input.current.value = "";
    setBusy(false);
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this photo?")) return;
    await fetch(`/api/job-photos/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div id="photos" className="scroll-mt-28">
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-3">
        {photoIds.map((id) => (
          <div key={id} className="relative">
            <a href={`/api/job-photos/${id}`} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/job-photos/${id}`} alt="Job photo" className="h-24 w-24 rounded-[4px] border border-line object-cover" />
            </a>
            {canEdit && (
              <button type="button" aria-label="Remove photo" onClick={() => remove(id)} className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-white text-danger shadow">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
        {canEdit && photoIds.length < 8 && (
          <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-[4px] border-2 border-dashed border-brand-light text-center text-[12px] text-brand hover:bg-brand-light/10">
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="grid place-items-center gap-1"><ImagePlus className="h-6 w-6" /> Add photos</span>}
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} disabled={busy} />
          </label>
        )}
      </div>
      {canEdit && photoIds.length === 0 && <p className="mt-2 text-[13px] text-muted">Photos help tradesmen understand the job and give more accurate prices.</p>}
    </div>
  );
}
