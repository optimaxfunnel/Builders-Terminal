import { STATUS_LABEL } from "@/lib/format";

const COLORS: Record<string, string> = {
  OPEN: "bg-brand-light/30 text-navy",
  IN_PROGRESS: "bg-star/20 text-[#9a5a00]",
  CLOSED: "bg-[#e5e5e5] text-[#555]",
  SENT: "bg-brand-light/30 text-navy",
  INTERESTED: "bg-star/20 text-[#9a5a00]",
  DECLINED: "bg-[#e5e5e5] text-[#555]",
  SHORTLISTED: "bg-success/15 text-[#2d7a2d]",
  HIRED: "bg-success/15 text-[#2d7a2d]",
  NOT_SELECTED: "bg-[#e5e5e5] text-[#555]",
  PENDING: "bg-brand-light/30 text-navy",
  INVOICED: "bg-star/20 text-[#9a5a00]",
  PAID: "bg-success/15 text-[#2d7a2d]",
  FAILED: "bg-danger/15 text-danger",
  CREDITED: "bg-[#e5e5e5] text-[#555]",
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${COLORS[status] ?? "bg-page text-body"}`}>{STATUS_LABEL[status] ?? status}</span>;
}
