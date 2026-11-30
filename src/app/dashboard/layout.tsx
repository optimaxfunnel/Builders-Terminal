import type { Metadata } from "next";
import AccountShell from "@/components/layout/AccountShell";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "My Jobs", robots: { index: false } };

const NAV = [
  { href: "/dashboard", label: "My Jobs", exact: true },
  { href: "/post-job", label: "Post a new job" },
  { href: "/dashboard/account", label: "Account settings" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["CUSTOMER"]);
  return (
    <AccountShell title={`Hello, ${user.firstName}`} subtitle="Track your jobs and the tradesmen interested in them." nav={NAV}>
      {children}
    </AccountShell>
  );
}
