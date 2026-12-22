export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const STATUS_LABEL: Record<string, string> = {
  OPEN: "Open",
  IN_PROGRESS: "Hired",
  HIRED: "Hired",
  NOT_SELECTED: "Not selected",
  PENDING: "To be billed",
  INVOICED: "Invoiced",
  PAID: "Paid",
  FAILED: "Payment failed",
  CREDITED: "Refunded",
  CLOSED: "Closed",
  SENT: "New lead",
  INTERESTED: "Interested",
  DECLINED: "Declined",
  SHORTLISTED: "Shortlisted",
};

/** "tel:" link target with spaces removed. */
export const telHref = (phone?: string | null) => `tel:${(phone ?? "").replace(/\s+/g, "")}`;

export function jobReference() {
  return "BT-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
}

