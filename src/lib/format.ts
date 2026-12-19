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
};

/** "tel:" link target with spaces removed. */
export const telHref = (phone?: string | null) => `tel:${(phone ?? "").replace(/\s+/g, "")}`;

export function jobReference() {
  return "BT-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
}

