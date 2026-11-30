"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export default function AddSubcategory({ categoryId }: { categoryId: number }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { loading, errors, submit } = useSubmit();
  const router = useRouter();
  const toast = useToast();
  return (
    <form
      className="mt-3 flex flex-wrap items-start gap-2"
      aria-label="Add subcategory"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit("/api/admin/subcategories", { categoryId, name, description })) {
          setName("");
          setDescription("");
          toast("success", "Subcategory added");
          router.refresh();
        }
      }}
    >
      <div>
        <input aria-label="Subcategory name" className="form-control w-48 py-1.5" placeholder="New subcategory" value={name} onChange={(e) => setName(e.target.value)} />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </div>
      <input aria-label="Description" className="form-control w-64 flex-1 py-1.5" placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <button className="btn-outline py-1.5" disabled={loading}>Add</button>
    </form>
  );
}
