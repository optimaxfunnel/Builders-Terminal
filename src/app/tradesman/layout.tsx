import type { Metadata } from "next";
import Link from "next/link";
import AccountShell from "@/components/layout/AccountShell";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canReceiveLeads, cardRequired } from "@/lib/tradesman";

export const metadata: Metadata = { title: "Tradesman Account", robots: { index: false } };

const NAV = [
  { href: "/tradesman", label: "My Leads", exact: true },
  { href: "/tradesman/profile", label: "Business profile" },
  { href: "/tradesman/documents", label: "Documents & checks" },
  { href: "/tradesman/fees", label: "Lead fees" },
  { href: "/tradesman/reviews", label: "Reviews" },
  { href: "/tradesman/card", label: "Payment card" },
  { href: "/tradesman/account", label: "Account settings" },
];

const banner = "mb-6 rounded-[4px] border px-4 py-3 text-[14px]";
const info = `${banner} border-brand-light bg-brand-light/20 text-navy`;
const danger = `${banner} border-danger/30 bg-danger/10 text-danger`;

export default async function TradesmanLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["TRADESMAN"]);
  const t = await prisma.tradesmanProfile.findUniqueOrThrow({
    where: { userId: user.id },
    include: { documents: true, categories: { include: { category: true } } },
  });
  const ready = canReceiveLeads(t, { cardRequired: cardRequired() });

  let notice: React.ReactNode = null;
  if (t.status === "SUSPENDED") {
    notice = <div className={danger} role="alert">Your account is suspended, so you won&apos;t receive leads. Please <Link href="/contact-us" className="underline">contact us</Link>.</div>;
  } else if (t.status === "REJECTED") {
    notice = <div className={danger} role="alert">Sorry, we weren&apos;t able to approve your application.{t.reviewNote ? ` ${t.reviewNote}` : ""} <Link href="/contact-us" className="underline">Contact us</Link> if you have questions.</div>;
  } else if (t.status === "NEEDS_CHANGES") {
    notice = <div className={danger} role="alert"><strong>Changes needed:</strong> {t.reviewNote ?? "please check your details and documents."} <Link href="/tradesman" className="font-medium underline">See your to-do list</Link></div>;
  } else if (t.status === "INCOMPLETE") {
    notice = <div className={info}>Finish your sign-up to start getting leads. <Link href="/tradesman" className="font-medium underline">See what&apos;s left</Link></div>;
  } else if (t.status === "PENDING_REVIEW") {
    notice = <div className={info}>Thanks! Your application is <strong>under review</strong>. We&apos;ll email you when you&apos;re approved.</div>;
  } else if (t.status === "APPROVED" && !ready) {
    notice = <div className={danger} role="alert">Leads are paused: a required document has expired or your card is missing. <Link href="/tradesman/documents" className="font-medium underline">Update your documents</Link></div>;
  }

  return (
    <AccountShell title={`Hello, ${user.firstName}`} subtitle={t.tradingName ?? "Tradesman account"} nav={NAV}>
      {!user.emailVerifiedAt && (
        <div className={info}>Please confirm your email address. <Link href="/tradesman/account" className="underline">Resend the link</Link></div>
      )}
      {notice}
      {children}
    </AccountShell>
  );
}
