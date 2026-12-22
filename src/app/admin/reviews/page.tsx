import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import Stars from "@/components/market/Stars";
import ActionButton from "@/components/ui/ActionButton";

export default async function AdminReviews() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { tradesman: { include: { user: true } }, job: { include: { customer: true } } },
  });
  return (
    <div className="card p-5">
      <h2 className="mb-4 text-[20px] font-normal text-ink">Reviews</h2>
      {reviews.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No reviews yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {reviews.map((r) => (
            <li key={r.id} className="py-4 text-[14px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Stars avg={r.rating} />
                  <Link href={`/trades/${r.tradesmanId}`} className="text-ink hover:text-brand">{r.tradesman.tradingName || `${r.tradesman.user.firstName} ${r.tradesman.user.lastName}`}</Link>
                </div>
                <div className="flex items-center gap-2">
                  {r.status === "HIDDEN" && <span className="badge bg-danger/15 text-danger">Hidden</span>}
                  <ActionButton
                    url={`/api/reviews/${r.id}`}
                    method="PATCH"
                    body={{ status: r.status === "HIDDEN" ? "PUBLISHED" : "HIDDEN" }}
                    className="btn-ghost px-2 py-1 text-[12px]"
                    confirm={r.status === "HIDDEN" ? undefined : "Hide this review? Only do this if it breaks the reviews policy."}
                    success={r.status === "HIDDEN" ? "Review shown" : "Review hidden"}
                  >
                    {r.status === "HIDDEN" ? "Show" : "Hide"}
                  </ActionButton>
                </div>
              </div>
              <p className="mt-1 text-[13px] text-muted">{r.job.customer.firstName} {r.job.customer.lastName} &middot; {r.job.title} &middot; {fmtDate(r.createdAt)}</p>
              <p className="mt-2 whitespace-pre-line">{r.body}</p>
              {r.reply && <p className="mt-2 rounded-[4px] bg-page px-3 py-2 text-[13px]"><span className="text-muted">Reply:</span> {r.reply}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
