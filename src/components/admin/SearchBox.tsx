"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export default function SearchBox({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const p = new URLSearchParams(params);
        if (q.trim()) p.set("q", q.trim());
        else p.delete("q");
        router.push(`${path}?${p.toString()}`);
      }}
      className="relative"
    >
      <label htmlFor="admin-q" className="sr-only">Search</label>
      <input id="admin-q" className="form-control w-56 py-1.5 pr-8" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
      <button aria-label="Search" className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted"><Search className="h-4 w-4" /></button>
    </form>
  );
}
