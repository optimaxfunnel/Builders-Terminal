import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { billingEnabled, effectiveStatus, trialDaysLeft } from "@/lib/billing";
import { fmtDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import Alert from "@/components/ui/Alert";

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const user = await requireUser(["TRADESMAN"]);
  const t = user.tradesman!;
  const status = effectiveStatus(t);
  const { result } = await searchParams;
  const enabled = billingEnabled();

  return (
    <div className="card p-5 md:p-6">
      <h2 className="mb-4 text-[20px] font-normal text-ink">Membership</h2>
      {result === "success" && <Alert kind="success">Thanks! Your membership is being activated. This can take a few seconds.</Alert>}
      {result === "cancelled" && <Alert kind="info">Checkout cancelled. You haven&apos;t been charged.</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[14px]">Status:</span> <StatusBadge status={status} />
      </div>
      <p className="mt-2 text-[14px]">
        {status === "TRIALING" && <>Your free trial ends on <strong>{fmtDate(t.trialEndsAt)}</strong> ({trialDaysLeft(t.trialEndsAt)} days left).</>}
        {status === "ACTIVE" && t.currentPeriodEnd && <>Your membership renews on <strong>{fmtDate(t.currentPeriodEnd)}</strong>.</>}
        {status === "EXPIRED" && <>Your free trial ended on {fmtDate(t.trialEndsAt)}.</>}
        {status === "PAST_DUE" && <>We couldn&apos;t take your last payment. Please update your card.</>}
        {status === "CANCELED" && <>Your membership has been cancelled.</>}
      </p>

      <div className="mt-6 rounded-[4px] border border-line p-5">
        <p className="text-[28px] font-medium text-ink">£20<span className="text-[14px] text-muted"> / month</span></p>
        <ul className="mt-2 space-y-1 text-[14px]">
          {["Unlimited leads in your trades and area", "Instant email alerts", "Cancel any time"].map((f) => (
            <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {f}</li>
          ))}
        </ul>

        <div className="mt-5">
          {!enabled ? (
            <Alert kind="info">
              Online payments aren&apos;t set up yet. Your trial and leads still work. Please <Link href="/contact-us" className="underline">contact us</Link> to activate your membership.
            </Alert>
          ) : t.stripeSubscriptionId && status !== "CANCELED" ? (
            <ActionButton url="/api/billing/portal" className="btn-outline">Manage payment &amp; billing</ActionButton>
          ) : (
            <ActionButton url="/api/billing/checkout" className="btn-success">
              {status === "TRIALING" ? "Set up membership now" : "Activate membership"}
            </ActionButton>
          )}
        </div>
      </div>
    </div>
  );
}
