"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Field from "@/components/ui/Field";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";
import { CHAT_NOTES_MAX } from "@/lib/validation";

export default function ChatNotesForm({ initial }: { initial: string }) {
  const toast = useToast();
  const [notes, setNotes] = useState(initial);
  const { loading, errors, message, submit } = useSubmit();
  return (
    <form
      aria-label="Extra information for the assistant"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit("/api/admin/chats/notes", { notes }, "PUT")) toast("success", "Saved. The assistant uses it from the next question.");
      }}
    >
      {message && <Alert>{message}</Alert>}
      <Field label="Notes" error={errors.notes} hint={`${notes.length} of ${CHAT_NOTES_MAX} characters. Visitors may be told anything written here.`}>
        {(id, d) => <textarea id={id} aria-describedby={d} maxLength={CHAT_NOTES_MAX} className="form-control min-h-[140px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="E.g. The office is closed from 24 December to 2 January. Messages will be answered from 3 January." />}
      </Field>
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
    </form>
  );
}
