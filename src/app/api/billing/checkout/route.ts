import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { billingEnabled, stripe } from "@/lib/billing";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl } from "@/lib/mail";

// Starts a Stripe Checkout session for the £20/month membership.
// Any unused trial days carry over as a Stripe trial, so nobody is charged early.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!billingEnabled()) return fail("Online payments are not configured yet.", 503);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const t = user.tradesman;

  let customerId = t.stripeCustomerId;
  if (!customerId) {
    const c = await stripe().customers.create({ email: user.email, name: `${user.firstName} ${user.lastName}`, metadata: { tradesmanId: t.id } });
    customerId = c.id;
    await prisma.tradesmanProfile.update({ where: { id: t.id }, data: { stripeCustomerId: customerId } });
  }

  const trialEnd = Math.floor(new Date(t.trialEndsAt).getTime() / 1000);
  const carryTrial = t.subscriptionStatus === "TRIALING" && trialEnd - Date.now() / 1000 > 48 * 3600;

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
    subscription_data: { metadata: { tradesmanId: t.id }, ...(carryTrial ? { trial_end: trialEnd } : {}) },
    client_reference_id: t.id,
    success_url: appUrl("/tradesman/billing?result=success"),
    cancel_url: appUrl("/tradesman/billing?result=cancelled"),
  });
  return ok({ ok: true, redirect: session.url });
}
