"use client";

import { Check } from "lucide-react";

type Props = {
  categories: { id: number; name: string }[];
  selected: number[];
  onChange: (ids: number[]) => void;
  error?: string;
};

export default function TradePicker({ categories, selected, onChange, error }: Props) {
  const toggle = (id: number) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  return (
    <fieldset>
      <legend className="sr-only">Trades</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {categories.map((c) => {
          const on = selected.includes(c.id);
          return (
            <label
              key={c.id}
              className={`flex cursor-pointer items-center gap-3 rounded-[3px] border px-4 py-3 transition-colors ${on ? "border-brand bg-brand-light/15" : "border-[#ddd] bg-white hover:border-brand-light"}`}
            >
              <input type="checkbox" className="sr-only" aria-label={c.name} value={c.id} checked={on} onChange={() => toggle(c.id)} />
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-[3px] border ${on ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white"}`} aria-hidden="true">
                {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className="text-ink">{c.name}</span>
            </label>
          );
        })}
      </div>
      {error && <span role="alert" className="field-error">{error}</span>}
    </fieldset>
  );
}
