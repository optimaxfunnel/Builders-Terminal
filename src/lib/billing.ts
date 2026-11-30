import "server-only";
import Stripe from "stripe";

/** Stripe is optional: billing UI shows a "not configured" notice until keys are set. */
export const billingEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID);

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

/** Status shown to users. A lapsed trial reads as EXPIRED even before any webhook arrives. */
export function effectiveStatus(t: { subscriptionStatus: string; trialEndsAt: Date }) {
  if (t.subscriptionStatus === "TRIALING" && new Date(t.trialEndsAt) <= new Date()) return "EXPIRED";
  return t.subscriptionStatus;
}

export function trialDaysLeft(trialEndsAt: Date) {
  return Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000));
}

/** Map a Stripe subscription status onto ours. */
export function mapStripeStatus(s: Stripe.Subscription.Status) {
  switch (s) {
    case "active":
    case "trialing":
      return "ACTIVE";
    case "past_due":
    case "unpaid":
    case "incomplete":
      return "PAST_DUE";
    default:
      return "CANCELED";
  }
}
