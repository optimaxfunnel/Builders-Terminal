"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import BusinessFields, { type BusinessForm } from "@/components/tradesman/BusinessFields";
import TradePicker from "@/components/tradesman/TradePicker";
import { useSubmit } from "@/components/ui/useSubmit";
import { errorsOf, tradesmanStepSchemas } from "@/lib/validation";

const STEPS = ["Sign up to be a tradesperson", "About your business", "Choose your primary trades"];

export default function TradesmanWizard({ categories }: { categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [maxReached, setMaxReached] = useState(1);
  const [account, setAccount] = useState({ firstName: "", lastName: "", phone: "", email: "", password: "" });
  const [business, setBusiness] = useState<BusinessForm>({
    description: "", businessAddress: "", town: "", postcode: "", maxDistanceMiles: "",
    businessType: "", tradingName: "", registeredCompanyName: "", companyNumber: "",
  });
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const { loading, errors, setErrors, message, submit, lastErrors } = useSubmit();
  const topRef = useRef<HTMLDivElement>(null);

  function go(n: number) {
    setStep(n);
    setErrors({});
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function next() {
    if (step === 1) {
      const r = tradesmanStepSchemas[1].safeParse(account);
      const e = errorsOf(r);
      if (!r.success) return setErrors(e);
      setCheckingEmail(true);
      try {
        const res = await fetch(`/api/auth/email-exists?email=${encodeURIComponent(account.email)}`);
        const { exists } = await res.json();
        if (exists) return setErrors({ email: "Email already exists" });
      } catch {
        /* the server checks again on submit */
      } finally {
        setCheckingEmail(false);
      }
    }
    if (step === 2) {
      const r = tradesmanStepSchemas[2].safeParse(business);
      if (!r.success) return setErrors(errorsOf(r));
    }
    setMaxReached((m) => Math.max(m, step + 1));
    go(step + 1);
  }

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) return next();
    const r = tradesmanStepSchemas[3].safeParse({ categoryIds });
    if (!r.success) return setErrors(errorsOf(r));
    const data = await submit<{ redirect: string }>("/api/auth/register-tradesman", { ...account, ...business, categoryIds });
    if (data) {
      router.push(data.redirect);
      router.refresh();
    } else {
      // Send the user back to whichever step has the server-side error, keeping the messages visible.
      const errs = lastErrors.current;
      const keys = Object.keys(errs);
      const target = keys.some((k) => k in account) ? 1 : keys.some((k) => k in business) ? 2 : 3;
      if (target !== 3) {
        setStep(target);
        setErrors(errs);
      }
    }
  }

  const acc = (k: keyof typeof account) => ({
    value: account[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setAccount((a) => ({ ...a, [k]: e.target.value })),
  });

  return (
    <div ref={topRef} className="scroll-mt-28">
      <ol className="mb-8 grid gap-2 sm:grid-cols-3" aria-label="Progress">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const active = n === step;
          const reachable = n <= maxReached;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => go(n)}
                aria-current={active ? "step" : undefined}
                className={`flex w-full items-center gap-3 rounded-[3px] border px-3 py-2 text-left text-[13px] ${active ? "border-brand bg-brand text-white" : reachable ? "cursor-pointer border-brand text-brand" : "cursor-not-allowed border-line text-muted"}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${active ? "border-white" : "border-current"}`}>{n}</span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <form onSubmit={finish} noValidate aria-label="Tradesman sign up">
        {message && <Alert>{message}</Alert>}

        {step === 1 && (
          <section>
            <h1 className="mb-4 text-[24px] font-normal text-ink">Sign up to be a tradesperson</h1>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field label="First name" error={errors.firstName}>{(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="given-name" {...acc("firstName")} />}</Field>
              <Field label="Last name" error={errors.lastName}>{(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="family-name" {...acc("lastName")} />}</Field>
            </div>
            <Field label="Phone number" error={errors.phone}>{(id, d) => <input id={id} aria-describedby={d} type="tel" className="form-control" autoComplete="tel" placeholder="07700 900123" {...acc("phone")} />}</Field>
            <Field label="Email" error={errors.email}>{(id, d) => <input id={id} aria-describedby={d} type="email" className="form-control" autoComplete="email" {...acc("email")} />}</Field>
            <Field label="Password" error={errors.password} hint="At least 8 characters">{(id, d) => <input id={id} aria-describedby={d} type="password" className="form-control" autoComplete="new-password" {...acc("password")} />}</Field>
            <p className="text-[13px]">Already a member? <Link href="/login?type=tradesman" className="text-brand hover:underline">Log in</Link></p>
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="mb-4 text-[24px] font-normal text-ink">About your business</h2>
            <BusinessFields form={business} errors={errors} onChange={(k, v) => setBusiness((b) => ({ ...b, [k]: v }))} />
          </section>
        )}

        {step === 3 && (
          <section>
            <h2 className="mb-1 text-[24px] font-normal text-ink">Choose your primary trades</h2>
            <p className="mb-4 text-[14px] text-muted">We&apos;ll send you leads for the trades you choose. You can change them later.</p>
            <TradePicker
              categories={categories}
              selected={categoryIds}
              onChange={(ids) => {
                setCategoryIds(ids);
                if (ids.length) {
                  setErrors((e) => {
                    const rest = { ...e };
                    delete rest.categoryIds;
                    return rest;
                  });
                }
              }}
              error={errors.categoryIds}
            />
            <p className="mt-4 text-[12px] text-muted">
              By finishing you agree to our <Link href="/terms" target="_blank" className="text-brand">terms</Link>. Joining is free. Next you&apos;ll upload your ID and insurance and add a card for future lead fees (nothing is charged now). We&apos;ll review your details before sending you leads.
            </p>
          </section>
        )}

        <div className="mt-6 flex items-center justify-between">
          {step > 1 ? <button type="button" className="btn-ghost" onClick={() => go(step - 1)}>Back</button> : <span />}
          {step < 3 ? (
            <button type="button" className="btn-primary min-w-[90px]" onClick={next} disabled={checkingEmail}>
              {checkingEmail ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Next
            </button>
          ) : (
            <button type="submit" className="btn-primary min-w-[110px]" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</> : "Finish!"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
