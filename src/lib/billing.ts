import "server-only";
import Stripe from "stripe";
import { prisma } from "./db";

// Pay-per-lead: in Phase 1 tradesmen only save a card (Stripe Checkout in "setup" mode).
// Shortlist fees, weekly invoices and collection are added in Phase 4.

export const billingEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY);

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

type TU = { id: string; email: string; firstName: string; lastName: string; phone: string | null };

/** Returns the tradesman's Stripe customer id, creating the customer the first time. */
export async function ensureStripeCustomer(tradesmanId: string, stripeCustomerId: string | null, user: TU) {
  if (stripeCustomerId) return stripeCustomerId;
  const c = await stripe().customers.create({
    email: user.email,
    name: `${user.firstName} ${user.lastName}`,
    phone: user.phone ?? undefined,
    metadata: { tradesmanId, userId: user.id },
  });
  await prisma.tradesmanProfile.update({ where: { id: tradesmanId }, data: { stripeCustomerId: c.id } });
  return c.id;
}

/** After Stripe Checkout (setup mode) returns, store the saved card's reference and display details. */
export async function saveCardFromCheckout(tradesmanId: string, stripeCustomerId: string, sessionId: string) {
  const s = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["setup_intent.payment_method"] });
  if (s.mode !== "setup" || s.customer !== stripeCustomerId || s.status !== "complete") return false;
  const si = s.setup_intent as Stripe.SetupIntent | null;
  const pm = si?.payment_method as Stripe.PaymentMethod | null;
  if (!pm?.card) return false;
  await stripe().customers.update(stripeCustomerId, { invoice_settings: { default_payment_method: pm.id } });
  await prisma.tradesmanProfile.update({
    where: { id: tradesmanId },
    data: {
      stripePaymentMethodId: pm.id,
      cardBrand: pm.card.brand,
      cardLast4: pm.card.last4,
      cardExpMonth: pm.card.exp_month,
      cardExpYear: pm.card.exp_year,
    },
  });
  return true;
}
