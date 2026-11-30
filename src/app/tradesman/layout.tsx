import type { Metadata } from "next";
import Link from "next/link";
import AccountShell from "@/components/layout/AccountShell";
import { requireUser } from "@/lib/auth";
import { effectiveStatus, trialDaysLeft } from "@/lib/billing";

export const metadata: Metadata = { title: "Tradesman Account", robots: { index: false } };

const NAV = [
  { href: "/tradesman", label: "My Leads", exact: true },
  { href: "/tradesman/profile", label: "Business profile" },
  { href: "/tradesman/billing", label: "Membership" },
  { href: "/tradesman/account", label: "Account settings" },
];

export default async function TradesmanLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["TRADESMAN"]);
  const t = user.tradesman!;
  const status = effectiveStatus(t);
  return (
    <AccountShell title={`Hello, ${user.firstName}`} subtitle={t.tradingName ?? "Tradesman account"} nav={NAV}>
      {!t.active ? (
        <div className="mb-6 rounded-[4px] border border-danger/30 bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
          Your account has been suspended. Please <Link href="/contact-us" className="underline">contact us</Link>.
        </div>
      ) : status === "TRIALING" ? (
        <div className="mb-6 rounded-[4px] border border-brand-light bg-brand-light/20 px-4 py-3 text-[14px] text-navy">
          Free trial: <strong>{trialDaysLeft(t.trialEndsAt)} days left</strong>.{" "}
          <Link href="/tradesman/billing" className="underline">Set up your membership</Link> to keep receiving leads.
        </div>
      ) : status === "EXPIRED" || status === "CANCELED" || status === "PAST_DUE" ? (
        <div className="mb-6 rounded-[4px] border border-danger/30 bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
          {status === "PAST_DUE" ? "Your last payment failed." : "Your membership isn't active."} You won&apos;t receive new leads until it is.{" "}
          <Link href="/tradesman/billing" className="font-medium underline">Activate membership</Link>
        </div>
      ) : null}
      {children}
    </AccountShell>
  );
}
