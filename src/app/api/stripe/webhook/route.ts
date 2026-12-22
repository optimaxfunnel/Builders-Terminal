import type Stripe from "stripe";
import { billingEnabled, stripe } from "@/lib/billing";
import { markInvoice } from "@/lib/fees";
import { fail, ok } from "@/lib/http";

/** Stripe tells us when a lead-fee invoice is paid or fails. The signature is checked. */
export async function POST(req: Request) {
  if (!billingEnabled() || !process.env.STRIPE_WEBHOOK_SECRET) return fail("Not configured", 503);
  const sig = req.headers.get("stripe-signature");
  if (!sig) return fail("Missing signature", 400);
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return fail("Bad signature", 400);
  }
  if (event.type === "invoice.paid" || event.type === "invoice.payment_succeeded") {
    await markInvoice((event.data.object as Stripe.Invoice).id!, "PAID");
  } else if (event.type === "invoice.payment_failed") {
    await markInvoice((event.data.object as Stripe.Invoice).id!, "FAILED");
  }
  return ok({ received: true });
}
