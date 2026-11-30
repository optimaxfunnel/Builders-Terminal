import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { mapStripeStatus, stripe } from "@/lib/billing";

// Stripe webhook: keeps each tradesman's membership status in sync.
// Point Stripe at /api/billing/webhook and subscribe to customer.subscription.* events.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new Response("Billing not configured", { status: 503 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type.startsWith("customer.subscription.")) {
    const sub = event.data.object as Stripe.Subscription;
    const tradesmanId = sub.metadata?.tradesmanId;
    const where = tradesmanId ? { id: tradesmanId } : { stripeCustomerId: String(sub.customer) };
    const periodEnd = sub.items?.data?.[0]?.current_period_end;
    await prisma.tradesmanProfile.updateMany({
      where,
      data: {
        stripeSubscriptionId: sub.id,
        subscriptionStatus: event.type === "customer.subscription.deleted" ? "CANCELED" : mapStripeStatus(sub.status),
        currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
      },
    });
  }
  return new Response("ok");
}
