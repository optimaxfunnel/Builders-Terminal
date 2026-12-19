import { redirect } from "next/navigation";
import { CreditCard } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { billingEnabled, saveCardFromCheckout } from "@/lib/billing";
import Alert from "@/components/ui/Alert";
import AddCardButton from "@/components/tradesman/AddCardButton";

export default async function CardPage({ searchParams }: { searchParams: Promise<{ session_id?: string; cancelled?: string }> }) {
  const user = await requireUser(["TRADESMAN"]);
  const { session_id, cancelled } = await searchParams;
  let t = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { userId: user.id } });

  let problem: string | null = null;
  if (session_id && billingEnabled() && t.stripeCustomerId) {
    const saved = await saveCardFromCheckout(t.id, t.stripeCustomerId, session_id).catch(() => false);
    if (saved) redirect("/tradesman/card?saved=1");
    problem = "We couldn't confirm your card. Please try again.";
    t = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { userId: user.id } });
  }

  return (
    <section className="card p-5 md:p-6">
      <h2 className="mb-2 text-[20px] font-normal text-ink">Payment card</h2>
      <p className="mb-5 text-[14px]">
        Joining Builders Terminal is free. You only pay a fee for a lead when a customer shortlists you and we share their contact
        details with you. The fee is shown on each lead before you express interest. We keep a card on file to collect these fees.
        <strong> Nothing is charged now.</strong>
      </p>
      {problem && <Alert>{problem}</Alert>}
      {cancelled && <Alert kind="info">No card was added.</Alert>}
      {!billingEnabled() ? (
        <Alert kind="info">Card payments aren&apos;t switched on yet. You can finish the rest of your sign-up now.</Alert>
      ) : t.cardLast4 ? (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 rounded-[4px] border border-line px-4 py-3">
            <CreditCard className="h-5 w-5 text-brand" />
            <span className="capitalize">{t.cardBrand}</span> ending <strong>{t.cardLast4}</strong>
            <span className="text-muted">· expires {String(t.cardExpMonth).padStart(2, "0")}/{t.cardExpYear}</span>
          </div>
          <AddCardButton label="Replace card" />
        </div>
      ) : (
        <AddCardButton label="Add a card" />
      )}
      <p className="mt-5 text-[13px] text-muted">Card details are entered on Stripe&apos;s secure page. Builders Terminal never sees or stores your full card number.</p>
    </section>
  );
}
