export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const STATUS_LABEL: Record<string, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  CLOSED: "Closed",
  SENT: "New lead",
  INTERESTED: "Interested",
  DECLINED: "Declined",
  SHORTLISTED: "Shortlisted",
  TRIALING: "Free trial",
  ACTIVE: "Active",
  PAST_DUE: "Payment overdue",
  CANCELED: "Cancelled",
  EXPIRED: "Trial expired",
};

/** "tel:" link target with spaces removed. */
export const telHref = (phone?: string | null) => `tel:${(phone ?? "").replace(/\s+/g, "")}`;

export function jobReference() {
  return "BT-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
}

/** Whether a tradesman can currently receive leads. */
export function canReceiveLeads(t: { active: boolean; subscriptionStatus: string; trialEndsAt: Date }) {
  if (!t.active) return false;
  if (t.subscriptionStatus === "ACTIVE") return true;
  if (t.subscriptionStatus === "TRIALING") return new Date(t.trialEndsAt) > new Date();
  return false;
}
