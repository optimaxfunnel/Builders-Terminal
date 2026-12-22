import { Star } from "lucide-react";

/** Star rating display, e.g. ★★★★☆ 4.3 (12 reviews). */
export default function Stars({ avg, count, size = 16 }: { avg: number; count?: number; size?: number }) {
  const rounded = Math.round(avg * 2) / 2;
  return (
    <span className="inline-flex items-center gap-1 text-[13px]" aria-label={count === 0 ? "No reviews yet" : `${avg.toFixed(1)} out of 5`}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={i <= rounded ? "fill-star text-star" : i - 0.5 === rounded ? "fill-star/50 text-star" : "text-line"}
            aria-hidden
          />
        ))}
      </span>
      {count !== undefined && (
        <span className="text-muted">{count === 0 ? "No reviews yet" : `${avg.toFixed(1)} (${count} review${count === 1 ? "" : "s"})`}</span>
      )}
    </span>
  );
}
