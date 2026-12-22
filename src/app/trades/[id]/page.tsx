import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { ratingsFor } from "@/lib/market";
import { BUSINESS_TYPES } from "@/data/categories";
import { DOCUMENT_LABEL } from "@/lib/tradesman";
import Stars from "@/components/market/Stars";

type P = { params: Promise<{ id: string }> };

async function load(id: string) {
  return prisma.tradesmanProfile.findFirst({
    where: { id, status: { in: ["APPROVED", "SUSPENDED"] } },
    include: {
      user: { select: { firstName: true, lastName: true } },
      categories: { include: { category: true } },
      documents: { where: { status: "ACCEPTED" }, select: { type: true, expiresAt: true } },
      reviews: { where: { status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, take: 50, include: { job: { select: { title: true, customer: { select: { firstName: true } } } } } },
      _count: { select: { leads: { where: { status: "HIRED" } } } },
    },
  });
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await load((await params).id);
  if (!t) return { title: "Tradesman" };
  const name = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
  return { title: `${name}: reviews and profile`, description: `${name}, ${t.categories.map((c) => c.category.name).join(", ")} in ${t.town ?? "London"}. Read verified reviews on Builders Terminal.` };
}

/** Public tradesman profile: what customers see before shortlisting. No contact details. */
export default async function TradesmanProfilePage({ params }: P) {
  const t = await load((await params).id);
  if (!t) notFound();
  const name = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
  const rating = (await ratingsFor([t.id])).get(t.id) ?? { avg: 0, count: 0 };
  const checks = [...new Set(t.documents.filter((d) => !d.expiresAt || d.expiresAt > new Date()).map((d) => d.type))].filter((x) => x !== "OTHER");

  return (
    <main className="bg-page py-10">
      <div className="container-bt max-w-[900px] space-y-6">
        <section className="card p-6 md:p-8">
          <h1 className="text-[28px] font-normal text-ink">{name}</h1>
          <div className="mt-1"><Stars avg={rating.avg} count={rating.count} size={20} /></div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-muted">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-brand" /> {t.town ?? t.postcode?.split(" ")[0] ?? "London"} &middot; covers {t.maxDistanceMiles >= 25 ? "25+" : t.maxDistanceMiles} miles</span>
            <span>{BUSINESS_TYPES.find((b) => b.value === t.businessType)?.label}</span>
            <span>Member since {fmtDate(t.approvedAt ?? t.createdAt)}</span>
            <span>{t._count.leads} job{t._count.leads === 1 ? "" : "s"} won on Builders Terminal</span>
          </p>
          <p className="mt-3 text-[14px]">{t.categories.map((c) => c.category.name).join(" · ")}</p>
          {t.description && <p className="mt-4 whitespace-pre-line text-[15px]">{t.description}</p>}
          {checks.length > 0 && (
            <div className="mt-5 rounded-[4px] bg-success/10 p-4">
              <p className="flex items-center gap-1 font-medium text-[#2d7a2d]"><ShieldCheck className="h-5 w-5" /> Checked by Builders Terminal</p>
              <ul className="mt-2 grid gap-1 text-[14px] sm:grid-cols-2">
                {checks.map((c) => <li key={c} className="flex items-center gap-1"><BadgeCheck className="h-4 w-4 text-success" /> {DOCUMENT_LABEL[c]?.replace(/ \(.*\)$/, "")}</li>)}
              </ul>
            </div>
          )}
        </section>

        <section className="card p-6 md:p-8">
          <h2 className="mb-4 text-[20px] font-normal text-ink">Reviews</h2>
          {t.reviews.length === 0 ? (
            <p className="text-[14px] text-muted">No reviews yet. Reviews come only from customers who hired {name} through Builders Terminal.</p>
          ) : (
            <ul className="space-y-5">
              {t.reviews.map((r) => (
                <li key={r.id} className="border-b border-line pb-5 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars avg={r.rating} />
                    <span className="text-[13px] text-muted">{r.job.customer.firstName} &middot; {fmtDate(r.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-muted">{r.job.title}</p>
                  <p className="mt-2 whitespace-pre-line text-[15px]">{r.body}</p>
                  {r.reply && (
                    <div className="mt-3 rounded-[4px] bg-page px-3 py-2 text-[14px]">
                      <p className="text-[13px] text-muted">Reply from {name}</p>
                      <p className="whitespace-pre-line">{r.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
