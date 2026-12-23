import type { Metadata } from "next";
import AccountShell from "@/components/layout/AccountShell";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/tradesmen", label: "Tradesmen" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/fees", label: "Lead fees & billing" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/messages", label: "Contact messages" },
  { href: "/admin/chats", label: "Website chats" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/emails", label: "Email log" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser(["ADMIN"]);
  return <AccountShell title="Admin" subtitle="Manage jobs, tradesmen and site content." nav={NAV}>{children}</AccountShell>;
}
