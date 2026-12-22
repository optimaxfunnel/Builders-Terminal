"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Star } from "lucide-react";
import Alert from "@/components/ui/Alert";
import { useSubmit } from "@/components/ui/useSubmit";
import { useToast } from "@/components/ui/Toast";

export default function ReviewForm({ jobId, tradesmanName, initial }: { jobId: string; tradesmanName: string; initial?: { rating: number; body: string } }) {
  const router = useRouter();
  const toast = useToast();
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [body, setBody] = useState(initial?.body ?? "");
  const [workStarted, setWorkStarted] = useState(Boolean(initial));
  const { loading, errors, message, submit } = useSubmit();

  return (
    <form
      aria-label="Leave a review"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await submit(`/api/jobs/${jobId}/review`, { rating, body, workStarted })) {
          toast("success", initial ? "Review updated" : "Thanks for your review!");
          router.refresh();
        }
      }}
    >
      {message && <Alert>{message}</Alert>}
      <p className="mb-2 text-[14px]">How was your experience with <strong>{tradesmanName}</strong>?</p>
      <div className="mb-1 flex gap-1" role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onClick={() => setRating(i)}>
            <Star className={`h-8 w-8 ${i <= rating ? "fill-star text-star" : "text-line"}`} />
          </button>
        ))}
      </div>
      {errors.rating && <p className="mb-2 text-[13px] text-danger">{errors.rating}</p>}
      <label htmlFor="review-body" className="mt-3 mb-1 block text-[14px]">Your review</label>
      <textarea id="review-body" className="form-control min-h-[110px]" maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did they do, and how did it go? Keep to the facts." />
      <p className="text-right text-[12px] text-muted">{body.length}/1000</p>
      {errors.body && <p className="mb-2 text-[13px] text-danger">{errors.body}</p>}
      <label className="mt-2 flex items-start gap-2 text-[14px]">
        <input type="checkbox" className="mt-1" checked={workStarted} onChange={(e) => setWorkStarted(e.target.checked)} />
        <span>The work has started, or I&apos;ve paid a deposit.</span>
      </label>
      {errors.workStarted && <p className="mb-2 text-[13px] text-danger">{errors.workStarted}</p>}
      <button className="btn-primary mt-3" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} {initial ? "Update review" : "Post review"}</button>
    </form>
  );
}
