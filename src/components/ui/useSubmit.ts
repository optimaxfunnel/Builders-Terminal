"use client";

import { useRef, useState } from "react";
import type { FieldErrors } from "@/lib/validation";

/** POST JSON to an API route and track loading, field errors and a general error message. */
export function useSubmit() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const lastErrors = useRef<FieldErrors>({});

  async function submit<T = Record<string, unknown>>(url: string, body: unknown, method = "POST"): Promise<T | null> {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastErrors.current = data.fieldErrors ?? {};
        setErrors(data.fieldErrors ?? {});
        setMessage(data.message ?? "Something went wrong. Please try again.");
        return null;
      }
      setErrors({});
      return data as T;
    } catch {
      setMessage("We couldn't reach the server. Check your connection and try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { loading, errors, setErrors, message, setMessage, submit, lastErrors };
}
