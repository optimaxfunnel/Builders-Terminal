// Tradesman checks and readiness. Shared by sign-up, the tradesman area, admin and lead matching.
// No "server-only" import: pure functions, also used by client components for labels.

export const TRADESMAN_STATUS_LABEL: Record<string, string> = {
  INCOMPLETE: "Sign-up not finished",
  PENDING_REVIEW: "Under review",
  NEEDS_CHANGES: "Changes needed",
  APPROVED: "Approved",
  REJECTED: "Not approved",
  SUSPENDED: "Suspended",
};

export const DOCUMENT_LABEL: Record<string, string> = {
  ID: "Photo ID (passport or driving licence)",
  INSURANCE: "Public liability insurance",
  GAS_SAFE: "Gas Safe registration card",
  ELECTRICAL: "Electrical competent person certificate (NICEIC, NAPIT, ELECSA)",
  QUALIFICATION: "Qualification",
  OTHER: "Other document",
};

// Trades that are regulated by law and need proof of registration before leads are sent.
export const GAS_TRADES = ["gas-work", "central-heating"];
export const ELECTRICAL_TRADES = ["electrical"];

type Doc = { type: string; status: string; expiresAt: Date | null };
type T = {
  status: string;
  businessType: string | null;
  postcode: string | null;
  stripePaymentMethodId: string | null;
  gasSafeNumber: string | null;
  electricalNumber: string | null;
  documents: Doc[];
  categories: { category: { slug: string } }[];
};

export const needsGasSafe = (t: Pick<T, "categories">) => t.categories.some((c) => GAS_TRADES.includes(c.category.slug));
export const needsElectrical = (t: Pick<T, "categories">) => t.categories.some((c) => ELECTRICAL_TRADES.includes(c.category.slug));

const current = (d: Doc) => d.status !== "REJECTED" && (!d.expiresAt || new Date(d.expiresAt) > new Date());
const hasDoc = (t: Pick<T, "documents">, type: string, mustBeAccepted = false) =>
  t.documents.some((d) => d.type === type && current(d) && (!mustBeAccepted || d.status === "ACCEPTED"));

/** Whether card details are required (only when Stripe is configured on the server). */
export const cardRequired = () => Boolean(process.env.STRIPE_SECRET_KEY);

export type CheckItem = { key: string; label: string; done: boolean; href: string };

/** The to-do list a tradesman must finish before submitting for review. */
export function checklist(t: T, opts: { cardRequired: boolean }): CheckItem[] {
  const items: CheckItem[] = [
    { key: "business", label: "Business details and work area", done: Boolean(t.businessType && t.postcode), href: "/tradesman/profile" },
    { key: "trades", label: "Choose your trades", done: t.categories.length > 0, href: "/tradesman/profile" },
    { key: "id", label: DOCUMENT_LABEL.ID, done: hasDoc(t, "ID"), href: "/tradesman/documents" },
    { key: "insurance", label: `${DOCUMENT_LABEL.INSURANCE} (with expiry date)`, done: hasDoc(t, "INSURANCE"), href: "/tradesman/documents" },
  ];
  if (needsGasSafe(t)) {
    items.push({ key: "gas", label: "Gas Safe registration (number and card)", done: Boolean(t.gasSafeNumber) && hasDoc(t, "GAS_SAFE"), href: "/tradesman/documents" });
  }
  if (needsElectrical(t)) {
    items.push({ key: "electrical", label: "Electrical scheme registration (number and certificate)", done: Boolean(t.electricalNumber) && hasDoc(t, "ELECTRICAL"), href: "/tradesman/documents" });
  }
  if (opts.cardRequired) {
    items.push({ key: "card", label: "Payment card for future lead fees (nothing is charged now)", done: Boolean(t.stripePaymentMethodId), href: "/tradesman/card" });
  }
  return items;
}

/** Leads go only to approved tradesmen whose required documents are accepted and in date, and who have a card on file. */
export function canReceiveLeads(t: T, opts: { cardRequired: boolean }) {
  if (t.status !== "APPROVED") return false;
  if (!hasDoc(t, "INSURANCE", true) || !hasDoc(t, "ID", true)) return false;
  if (needsGasSafe(t) && !hasDoc(t, "GAS_SAFE", true)) return false;
  if (needsElectrical(t) && !hasDoc(t, "ELECTRICAL", true)) return false;
  if (opts.cardRequired && !t.stripePaymentMethodId) return false;
  return true;
}
