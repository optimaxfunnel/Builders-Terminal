"use client";

import Field from "@/components/ui/Field";
import { BUSINESS_TYPES, TRAVEL_DISTANCES } from "@/data/categories";
import type { FieldErrors } from "@/lib/validation";

export type BusinessForm = {
  description: string;
  businessAddress: string;
  town: string;
  postcode: string;
  maxDistanceMiles: string;
  businessType: string;
  tradingName: string;
  registeredCompanyName: string;
  companyNumber: string;
};

type Props = {
  form: BusinessForm;
  errors: FieldErrors;
  onChange: (k: keyof BusinessForm, v: string) => void;
};

/** Business details fields, shared by the sign-up wizard (step 2) and the profile page. */
export default function BusinessFields({ form, errors, onChange }: Props) {
  const bind = (k: keyof BusinessForm) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(k, e.target.value),
  });
  const isLtd = form.businessType === "LIMITED_COMPANY" || form.businessType === "LIMITED_PARTNERSHIP";
  return (
    <>
      <Field label="Please tell us about your business, your experience and the type of work you normally undertake." error={errors.description}>
        {(id, d) => <textarea id={id} aria-describedby={d} rows={5} className="form-control" {...bind("description")} />}
      </Field>
      <Field label="Business address" error={errors.businessAddress}>
        {(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="street-address" {...bind("businessAddress")} />}
      </Field>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Town" error={errors.town}>
          {(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="address-level2" {...bind("town")} />}
        </Field>
        <Field label="Postcode" error={errors.postcode}>
          {(id, d) => <input id={id} aria-describedby={d} className="form-control uppercase" autoComplete="postal-code" placeholder="E.g. SW19 2AB" {...bind("postcode")} />}
        </Field>
      </div>
      <Field label="What is the maximum distance you are willing to travel for work?" error={errors.maxDistanceMiles} hint="This decides which leads we send you.">
        {(id, d) => (
          <select id={id} aria-describedby={d} className="form-control" {...bind("maxDistanceMiles")}>
            <option value="">Select Distance</option>
            {TRAVEL_DISTANCES.map((m) => (
              <option key={m} value={m}>{m === 25 ? "25+" : m} Miles</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Business type" error={errors.businessType}>
        {(id, d) => (
          <select id={id} aria-describedby={d} className="form-control" {...bind("businessType")}>
            <option value="">Select business type</option>
            {BUSINESS_TYPES.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Trading name" error={errors.tradingName}>
        {(id, d) => <input id={id} aria-describedby={d} className="form-control" autoComplete="organization" {...bind("tradingName")} />}
      </Field>
      {isLtd && (
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Registered company name" error={errors.registeredCompanyName}>
            {(id, d) => <input id={id} aria-describedby={d} className="form-control" {...bind("registeredCompanyName")} />}
          </Field>
          <Field label="Company registration number" error={errors.companyNumber}>
            {(id, d) => <input id={id} aria-describedby={d} className="form-control" {...bind("companyNumber")} />}
          </Field>
        </div>
      )}
    </>
  );
}
