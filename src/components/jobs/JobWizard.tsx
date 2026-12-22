"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import StepIndicator from "@/components/ui/StepIndicator";
import Field from "@/components/ui/Field";
import { errorsOf, jobStepSchemas, type FieldErrors } from "@/lib/validation";

type Category = { id: number; name: string };
type Sub = { id: number; name: string; description: string };

type Props = {
  categories: Category[];
  initialCategoryId?: number;
  source?: string;
  user?: { name: string; email: string; phone: string } | null;
  heading?: string;
};

const STEP_NAMES = ["Category", "Service", "Details", "Description", "Headline", "Contact"];
const LAST = STEP_NAMES.length;

const CHOICES = {
  propertyType: [
    { value: "DOMESTIC", label: "Domestic property", hint: "A home, flat or garden" },
    { value: "COMMERCIAL", label: "Commercial property", hint: "A shop, office or other business premises" },
  ],
  timing: [
    { value: "ASAP", label: "As soon as possible", hint: "" },
    { value: "WEEKS_2", label: "Within 2 weeks", hint: "" },
    { value: "MONTH", label: "Within a month", hint: "" },
    { value: "FLEXIBLE", label: "I'm flexible", hint: "" },
  ],
  size: [
    { value: "SMALL", label: "Small job", hint: "A few hours, e.g. fix a leak, hang a door" },
    { value: "MEDIUM", label: "Medium job", hint: "About a day, e.g. replace a radiator, tile a splashback" },
    { value: "LARGE", label: "Large job", hint: "Several days, e.g. new bathroom, rewire" },
    { value: "MAJOR", label: "Major project", hint: "Weeks, e.g. extension, loft conversion" },
  ],
} as const;

export default function JobWizard({ categories, initialCategoryId, source, user, heading }: Props) {
  const [step, setStep] = useState(1);
  const [maxReached, setMaxReached] = useState(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    categoryId: String(initialCategoryId ?? categories[0]?.id ?? ""),
    subCategoryId: "",
    propertyType: "DOMESTIC",
    timing: "",
    size: "",
    description: "",
    title: "",
    postcode: "",
    email: user?.email ?? "",
    name: user?.name ?? "",
    phone: user?.phone ?? "",
  });
  const [subs, setSubs] = useState<Sub[] | null>(null);
  const [subsState, setSubsState] = useState<"idle" | "loading" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; reference: string; matched: number; accountExists: boolean; loggedIn: boolean; note: string } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // Load subcategories whenever the category changes (mirrors the original AJAX call).
  async function loadSubs(categoryId: string) {
    if (!categoryId) return;
    setSubsState("loading");
    try {
      const res = await fetch(`/api/categories/${categoryId}/subcategories`);
      if (!res.ok) throw new Error();
      const data: Sub[] = await res.json();
      setSubs(data);
      setForm((f) => ({ ...f, subCategoryId: data.some((s) => String(s.id) === f.subCategoryId) ? f.subCategoryId : String(data[0]?.id ?? "") }));
      setSubsState("idle");
    } catch {
      setSubsState("error");
    }
  }
  useEffect(() => {
    loadSubs(form.categoryId);
  }, [form.categoryId]);

  function goTo(n: number) {
    setStep(n);
    setErrors({});
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function validate(n: number) {
    const r = jobStepSchemas[n as 1 | 2 | 3 | 4 | 5 | 6].safeParse(form);
    const e = errorsOf(r);
    setErrors(e);
    return r.success;
  }

  function next() {
    if (!validate(step)) return;
    const n = step + 1;
    setMaxReached((m) => Math.max(m, n));
    goTo(n);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < LAST) return next();
    // Re-check every step in case an earlier one was edited.
    for (const n of [1, 2, 3, 4, 5, 6]) {
      if (!validate(n)) {
        goTo(n);
        validate(n);
        return;
      }
    }
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: source ?? "post-job" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setServerError(data.message ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(data);
      setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setServerError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div ref={topRef} className="card scroll-mt-28 p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
        <h2 className="mt-3 text-[24px] font-medium text-ink">Thank you, your job has been posted!</h2>
        <p className="mt-2">
          Your reference is <strong className="text-ink">{done.reference}</strong>. We&apos;ve emailed you a copy.
        </p>
        <p className="mt-2 text-[14px]">
          {done.matched > 0
            ? `We've sent your job to ${done.matched} local tradesm${done.matched === 1 ? "an" : "en"}. You'll get an email each time one is interested. Then you choose who to shortlist.`
            : "We're finding local tradesmen for your job. You'll get an email when someone is interested."}
        </p>
        <p className="mt-2 text-[14px]">
          {done.note}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {done.loggedIn ? (
            <>
              <Link href={`/dashboard/jobs/${done.id}`} className="btn-primary">View my job</Link>
              <Link href={`/dashboard/jobs/${done.id}#photos`} className="btn-outline">Add photos</Link>
            </>
          ) : (
            <Link href="/login" className="btn-primary">Log in to see who&apos;s interested</Link>
          )}
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setDone(null);
              setForm((f) => ({ ...f, description: "", title: "" }));
              setStep(1);
              setMaxReached(1);
            }}
          >
            Post another job
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {heading ? <h1 className="mb-6 text-[30px] font-medium text-ink">{heading}</h1> : null}
      <StepIndicator steps={STEP_NAMES} current={step} maxReached={maxReached} onSelect={(n) => goTo(n)} />

      <form onSubmit={submit} noValidate aria-label="Post a job">
        {step === 1 && (
          <section>
            <Field label="What would you like to have done?" error={errors.categoryId}>
              {(id, d) => (
                <select id={id} aria-describedby={d} className="form-control" value={form.categoryId} onChange={set("categoryId")}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </Field>
          </section>
        )}

        {step === 2 && (
          <fieldset>
            <legend className="mb-3 text-[18px] text-ink">What type of service do you need?</legend>
            {subsState === "loading" && (
              <p className="flex items-center gap-2 text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading services…</p>
            )}
            {subsState === "error" && (
              <p className="flex items-center gap-3 text-danger">
                Couldn&apos;t load the services.
                <button type="button" className="btn-ghost" onClick={() => loadSubs(form.categoryId)}>
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              </p>
            )}
            {subsState === "idle" && subs && subs.length === 0 && <p className="text-muted">No services listed for this category. Just continue.</p>}
            {subsState === "idle" && subs && (
              <div className="grid gap-2">
                {subs.map((s) => (
                  <label
                    key={s.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[3px] border bg-white px-4 py-3 transition-colors ${
                      form.subCategoryId === String(s.id) ? "border-brand bg-brand-light/15" : "border-[#ddd] hover:border-brand-light"
                    }`}
                  >
                    <input type="radio" name="subCategoryId" value={s.id} checked={form.subCategoryId === String(s.id)} onChange={set("subCategoryId")} className="mt-1 accent-brand" />
                    <span>
                      <span className="block text-ink">{s.name}</span>
                      <small className="text-muted">{s.description}</small>
                    </span>
                  </label>
                ))}
              </div>
            )}
            {errors.subCategoryId && <span className="field-error">{errors.subCategoryId}</span>}
          </fieldset>
        )}

        {step === 3 && (
          <section className="space-y-6">
            {([
              ["propertyType", "Is this for a domestic or commercial property?"],
              ["timing", "When would you like the work to start?"],
              ["size", "Roughly how big is the job?"],
            ] as const).map(([key, legend]) => (
              <fieldset key={key}>
                <legend className="mb-2 text-[18px] text-ink">{legend}</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CHOICES[key].map((o) => (
                    <label
                      key={o.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-[3px] border bg-white px-4 py-3 transition-colors ${
                        form[key] === o.value ? "border-brand bg-brand-light/15" : "border-[#ddd] hover:border-brand-light"
                      }`}
                    >
                      <input type="radio" name={key} value={o.value} checked={form[key] === o.value} onChange={set(key)} className="mt-1 accent-brand" />
                      <span>
                        <span className="block text-ink">{o.label}</span>
                        {o.hint && <small className="text-muted">{o.hint}</small>}
                      </span>
                    </label>
                  ))}
                </div>
                {errors[key] && <span className="field-error">{errors[key]}</span>}
              </fieldset>
            ))}
          </section>
        )}

        {step === 4 && (
          <section>
            <h2 className="text-[18px] text-ink">Describe your job in detail</h2>
            <p className="mb-3 text-[13px] text-muted">
              Good descriptions attract good tradespeople. Give details of the job, location and purpose. Include materials and finish preferences if you have any.
            </p>
            <Field label="Job description" error={errors.description}>
              {(id, d) => (
                <textarea
                  id={id}
                  aria-describedby={d}
                  rows={6}
                  className="form-control"
                  placeholder="E.g. Two matching pine wardrobes for my bedroom. I have the materials already, I just need someone to come and build them..."
                  value={form.description}
                  onChange={set("description")}
                />
              )}
            </Field>
            <p className="-mt-2 text-right text-[12px] text-muted">{form.description.length}/3000</p>
          </section>
        )}

        {step === 5 && (
          <section>
            <h2 className="text-[18px] text-ink">Give your job a headline</h2>
            <p className="mb-3 text-[13px] text-muted">More tradespeople express interest in jobs that have a descriptive name.</p>
            <Field label="Headline" error={errors.title}>
              {(id, d) => (
                <input id={id} aria-describedby={d} className="form-control" placeholder="E.g. New skirting boards and door hanging" value={form.title} onChange={set("title")} maxLength={100} />
              )}
            </Field>
          </section>
        )}

        {step === 6 && (
          <section>
            <h2 className="text-[18px] text-ink">Postcode for the job</h2>
            <p className="mb-3 text-[13px] text-muted">To find tradesmen near you we need to know where you are based.</p>
            <Field label="Postcode" error={errors.postcode}>
              {(id, d) => <input id={id} aria-describedby={d} className="form-control uppercase" placeholder="E.g. SW1A 1AA" value={form.postcode} onChange={set("postcode")} autoComplete="postal-code" />}
            </Field>
            <Field label="Email address" error={errors.email}>
              {(id, d) => <input id={id} aria-describedby={d} type="email" className="form-control" placeholder="Email" value={form.email} onChange={set("email")} autoComplete="email" readOnly={!!user} />}
            </Field>
            <Field label="Name" error={errors.name}>
              {(id, d) => <input id={id} aria-describedby={d} className="form-control" placeholder="Name" value={form.name} onChange={set("name")} autoComplete="name" />}
            </Field>
            <Field label="Mobile number" error={errors.phone}>
              {(id, d) => <input id={id} aria-describedby={d} type="tel" className="form-control" placeholder="Mobile Number" value={form.phone} onChange={set("phone")} autoComplete="tel" />}
            </Field>
            <p className="text-[12px] text-muted">
              By posting your job you agree to our <Link href="/terms" className="text-brand">terms</Link> and{" "}
              <Link href="/privacy-policy" className="text-brand">privacy policy</Link>. Posting is free. We only share your contact details with tradesmen you choose to shortlist.
            </p>
          </section>
        )}

        {serverError && <p role="alert" className="mt-4 rounded-[3px] bg-danger/10 px-3 py-2 text-[14px] text-danger">{serverError}</p>}

        <div className="mt-5 flex items-center justify-between">
          {step > 1 ? (
            <button type="button" className="btn-ghost" onClick={() => goTo(step - 1)}>Back</button>
          ) : (
            <span />
          )}
          {step < LAST ? (
            <button type="button" className="btn-primary min-w-[90px]" onClick={next} disabled={step === 2 && subsState !== "idle"}>
              Next
            </button>
          ) : (
            <button type="submit" className="btn-primary min-w-[110px]" disabled={submitting}>
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Posting…</> : "Finish!"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
