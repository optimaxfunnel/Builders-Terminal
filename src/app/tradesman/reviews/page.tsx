import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { ratingsFor } from "@/lib/market";
import Stars from "@/components/market/Stars";
import ReplyForm from "@/components/market/ReplyForm";

export default async function TradesmanReviewsPage() {
  const user = await requireUser(["TRADESMAN"]);
  const tid = user.tradesman!.id;
  const [reviews, ratings] = await Promise.all([
    prisma.review.findMany({ where: { tradesmanId: tid }, orderBy: { createdAt: "desc" }, include: { job: { include: { customer: true } } } }),
    ratingsFor([tid]),
  ]);
  const r = ratings.get(tid) ?? { avg: 0, count: 0 };

  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6">
        <h2 className="mb-2 text-[20px] font-normal text-ink">Your reviews</h2>
        <Stars avg={r.avg} count={r.count} size={20} />
        <p className="mt-2 text-[14px]">
          Customers who hire you through Builders Terminal are asked for a review once work starts. Good reviews move you up the list when customers compare interested tradesmen.{" "}
          <Link href={`/trades/${tid}`} className="text-brand hover:underline">See your public profile</Link>
        </p>
      </section>
      {reviews.length === 0 ? (
        <section className="card p-5 text-[14px] text-muted">No reviews yet.</section>
      ) : (
        reviews.map((rv) => (
          <section key={rv.id} className="card p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Stars avg={rv.rating} />
              <span className="text-[13px] text-muted">{rv.job.customer.firstName} &middot; {rv.job.title} &middot; {fmtDate(rv.createdAt)}{rv.status === "HIDDEN" ? " · hidden by admin" : ""}</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-[14px]">{rv.body}</p>
            <div className="mt-4 border-t border-line pt-3">
              <ReplyForm reviewId={rv.id} initial={rv.reply ?? ""} />
            </div>
          </section>
        ))
      )}
    </div>
  );
}
