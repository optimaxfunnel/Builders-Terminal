"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { contactSchema, errorsOf, type FieldErrors } from "@/lib/validation";
import { useToast } from "@/components/ui/Toast";

const EMPTY = { name: "", email: "", phone: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const toast = useToast();

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = contactSchema.safeParse(form);
    setErrors(errorsOf(r));
    if (!r.success) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        toast("error", data.message ?? "Sorry, your message could not be sent.");
        return;
      }
      setForm(EMPTY);
      toast("success", "Thanks! Your message has been sent. We'll get back to you soon.");
    } catch {
      toast("error", "We couldn't reach the server. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const input = (k: keyof typeof EMPTY, placeholder: string, type = "text", auto?: string) => (
    <div className={`mb-4 ${errors[k] ? "has-error" : ""}`}>
      <label className="sr-only" htmlFor={`c-${k}`}>{placeholder}</label>
      <input id={`c-${k}`} type={type} className="form-control" placeholder={placeholder} value={form[k]} onChange={set(k)} autoComplete={auto} aria-invalid={!!errors[k]} />
      {errors[k] && <span role="alert" className="field-error">{errors[k]}</span>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-x-6 md:grid-cols-2" aria-label="Contact form">
      <div>
        {input("name", "Your Name *", "text", "name")}
        {input("email", "Your Email *", "email", "email")}
        {input("phone", "Your Phone Number *", "tel", "tel")}
      </div>
      <div className={`mb-4 ${errors.message ? "has-error" : ""}`}>
        <label className="sr-only" htmlFor="c-message">Your Message</label>
        <textarea id="c-message" className="form-control h-[150px] resize-y" placeholder="Your Message *" value={form.message} onChange={set("message")} aria-invalid={!!errors.message} />
        {errors.message && <span role="alert" className="field-error">{errors.message}</span>}
      </div>
      <div>
        <button type="submit" className="btn-primary" disabled={sending}>
          {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Send Message"}
        </button>
      </div>
    </form>
  );
}
