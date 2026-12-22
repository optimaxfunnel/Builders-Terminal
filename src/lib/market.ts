import "server-only";
import { prisma } from "./db";

// Marketplace rules (MyBuilder-style). Fees and the shortlist limit are admin-editable settings.

export const JOB_SIZES = [
  { value: "SMALL", label: "Small job", hint: "A few hours, e.g. fix a leak, hang a door", defaultFee: 400 },
  { value: "MEDIUM", label: "Medium job", hint: "About a day, e.g. replace a boiler part, tile a splashback", defaultFee: 800 },
  { value: "LARGE", label: "Large job", hint: "Several days, e.g. new bathroom, rewire", defaultFee: 1500 },
  { value: "MAJOR", label: "Major project", hint: "Weeks, e.g. extension, loft conversion", defaultFee: 2500 },
] as const;

export const TIMINGS = [
  { value: "ASAP", label: "As soon as possible" },
  { value: "WEEKS_2", label: "Within 2 weeks" },
  { value: "MONTH", label: "Within a month" },
  { value: "FLEXIBLE", label: "I'm flexible" },
] as const;

export const PROPERTY_TYPES = [
  { value: "DOMESTIC", label: "Domestic property" },
  { value: "COMMERCIAL", label: "Commercial property" },
] as const;

export const DEFAULT_SHORTLIST_LIMIT = 3;

export async function getSetting(key: string, fallback: string) {
  const s = await prisma.setting.findUnique({ where: { key } });
  return s?.value ?? fallback;
}

/** Current fee in pence for a job size. */
export async function feeForSize(size: string) {
  const def = JOB_SIZES.find((s) => s.value === size)?.defaultFee ?? 800;
  return Number(await getSetting(`fee.${size}`, String(def))) || def;
}

export async function feeTable() {
  return Promise.all(JOB_SIZES.map(async (s) => ({ ...s, fee: await feeForSize(s.value) })));
}

export async function shortlistLimit() {
  return Number(await getSetting("shortlist.limit", String(DEFAULT_SHORTLIST_LIMIT))) || DEFAULT_SHORTLIST_LIMIT;
}

export const money = (pence: number) => `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`;

/**
 * Before shortlisting, neither side may share contact details (that's what the lead fee pays for).
 * Returns a reason if the text looks like it contains a phone number, email address or link.
 */
export function contactDetailsIn(text: string): string | null {
  const t = text.toLowerCase();
  if (/[a-z0-9._%+-]+\s*(@|\(at\)|\[at\]| at )\s*[a-z0-9-]+\s*(\.|\(dot\)| dot )\s*[a-z]{2,}/.test(t)) return "an email address";
  // 10+ digits close together (spaces, dashes, dots or brackets between them) looks like a phone number.
  if (/(\d[\s\-().]{0,2}){10,}/.test(t)) return "a phone number";
  if (/(https?:\/\/|www\.|\.(com|co\.uk|uk|net|org)\b)/.test(t)) return "a website link";
  if (/whats\s*app|facebook\.com|instagram/.test(t)) return "an outside contact method";
  return null;
}

export type Rating = { avg: number; count: number };

export async function ratingsFor(tradesmanIds: string[]): Promise<Map<string, Rating>> {
  if (!tradesmanIds.length) return new Map();
  const rows = await prisma.review.groupBy({
    by: ["tradesmanId"],
    where: { tradesmanId: { in: tradesmanIds }, status: "PUBLISHED" },
    _avg: { rating: true },
    _count: true,
  });
  return new Map(rows.map((r) => [r.tradesmanId, { avg: r._avg.rating ?? 0, count: r._count }]));
}

type Ranked = { id: string; tradesmanId: string; distance: number | null; tradesman: { createdAt: Date } };

/**
 * Orders interested tradesmen for the customer, like MyBuilder: reviews first, then responsiveness
 * (interest shown in the past week), then distance. Tradesmen in their first 2 months get a boost so
 * newcomers can win work.
 */
export async function rankInterested<T extends Ranked>(leads: T[]): Promise<(T & { rating: Rating })[]> {
  const ids = [...new Set(leads.map((l) => l.tradesmanId))];
  const ratings = await ratingsFor(ids);
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const activity = ids.length
    ? await prisma.jobLead.groupBy({ by: ["tradesmanId"], where: { tradesmanId: { in: ids }, interestedAt: { gte: weekAgo } }, _count: true })
    : [];
  const act = new Map(activity.map((a) => [a.tradesmanId, a._count]));
  const twoMonths = Date.now() - 61 * 86_400_000;
  const score = (l: T) => {
    const r = ratings.get(l.tradesmanId);
    const ratingScore = r ? (r.avg / 5) * Math.min(1, 0.5 + r.count / 10) : 0.45;
    const responsive = Math.min(1, (act.get(l.tradesmanId) ?? 0) / 10);
    const near = l.distance == null ? 0.5 : Math.max(0, 1 - l.distance / 25);
    const newcomer = new Date(l.tradesman.createdAt).getTime() > twoMonths ? 0.15 : 0;
    return ratingScore * 0.5 + responsive * 0.2 + near * 0.3 + newcomer;
  };
  return leads
    .map((l) => ({ ...l, rating: ratings.get(l.tradesmanId) ?? { avg: 0, count: 0 } }))
    .sort((a, b) => score(b) - score(a));
}

/** Credit balance in pence. */
export async function creditBalance(tradesmanId: string) {
  const r = await prisma.creditEntry.aggregate({ where: { tradesmanId }, _sum: { amountPence: true } });
  return r._sum.amountPence ?? 0;
}
