"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import BusinessFields, { type BusinessForm } from "@/components/tradesman/BusinessFields";
import TradePicker from "@/components/tradesman/TradePicker";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";
import { errorsOf, tradesmanProfileSchema } from "@/lib/validation";

type Initial = BusinessForm & { phone: string; categoryIds: number[] };

export default function ProfileForm({ initial, categories }: { initial: Initial; categories: { id: number; name: string }[] }) {
  const { phone: p0, categoryIds: c0, ...b0 } = initial;
  const [business, setBusiness] = useState<BusinessForm>(b0);
  const [phone, setPhone] = useState(p0);
  const [categoryIds, setCategoryIds] = useState(c0);
  const { loading, errors, setErrors, message, submit } = useSubmit();
  const toast = useToast();
  const router = useRouter();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = { ...business, phone, categoryIds };
    const r = tradesmanProfileSchema.safeParse(body);
    setErrors(errorsOf(r));
    if (!r.success) return;
    if (await submit("/api/tradesman/profile", body, "PATCH")) {
      toast("success", "Profile saved");
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} noValidate aria-label="Business profile">
      {message && <Alert>{message}</Alert>}
      <Field label="Phone number" error={errors.phone}>
        {(i, d) => <input id={i} aria-describedby={d} type="tel" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />}
      </Field>
      <BusinessFields form={business} errors={errors} onChange={(k, v) => setBusiness((b) => ({ ...b, [k]: v }))} />
      <h3 className="mt-6 mb-3 text-[18px] font-normal text-ink">Your trades</h3>
      <TradePicker categories={categories} selected={categoryIds} onChange={setCategoryIds} error={errors.categoryIds} />
      <button className="btn-primary mt-6" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save profile</button>
    </form>
  );
}
