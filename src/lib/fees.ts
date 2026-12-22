import "server-only";
import { prisma } from "./db";
import { billingEnabled, stripe } from "./billing";
import { appUrl, esc, sendMail } from "./mail";
import { creditBalance, money } from "./market";
import { syncContact } from "./ghl";

const OVERDUE_DAYS = 15;

/**
 * Weekly billing run (MyBuilder-style): each tradesman's new lead fees go on one invoice, account
 * credit is used first, and the rest is charged to the saved card. Safe to run more than once.
 */
export async function runBilling() {
  const pending = await prisma.leadCharge.groupBy({ by: ["tradesmanId"], where: { status: "PENDING" }, _sum: { amountPence: true } });
  const results: { tradesmanId: string; total: number; fromCredit: number; invoiced: number; invoiceId?: string; error?: string }[] = [];

  for (const p of pending) {
    const total = p._sum.amountPence ?? 0;
    const charges = await prisma.leadCharge.findMany({
      where: { tradesmanId: p.tradesmanId, status: "PENDING" },
      include: { lead: { include: { job: true } } },
    });
    const t = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { id: p.tradesmanId }, include: { user: true } });
    const credit = Math.max(0, await creditBalance(t.id));
    const fromCredit = Math.min(credit, total);
    const due = total - fromCredit;

    if (due === 0) {
      await prisma.$transaction([
        prisma.creditEntry.create({ data: { tradesmanId: t.id, amountPence: -fromCredit, reason: `Used on ${charges.length} lead fee(s)` } }),
        prisma.leadCharge.updateMany({ where: { id: { in: charges.map((c) => c.id) } }, data: { status: "PAID", paidAt: new Date(), invoicedAt: new Date() } }),
      ]);
      results.push({ tradesmanId: t.id, total, fromCredit, invoiced: 0 });
      continue;
    }
    if (!billingEnabled() || !t.stripeCustomerId || !t.stripePaymentMethodId) {
      results.push({ tradesmanId: t.id, total, fromCredit: 0, invoiced: 0, error: billingEnabled() ? "no card on file" : "Stripe not configured" });
      continue;
    }

    try {
      const s = stripe();
      const invoice = await s.invoices.create({
        customer: t.stripeCustomerId,
        collection_method: "charge_automatically",
        default_payment_method: t.stripePaymentMethodId,
        auto_advance: true,
        currency: "gbp",
        description: "Builders Terminal lead fees",
        metadata: { tradesmanId: t.id },
      });
      for (const c of charges) {
        await s.invoiceItems.create({
          customer: t.stripeCustomerId,
          invoice: invoice.id,
          currency: "gbp",
          amount: c.amountPence,
          description: `Lead fee: ${c.lead.job.title} (${c.lead.job.reference})`,
        });
      }
      if (fromCredit > 0) {
        await s.invoiceItems.create({ customer: t.stripeCustomerId, invoice: invoice.id, currency: "gbp", amount: -fromCredit, description: "Account credit applied" });
      }
      await prisma.$transaction([
        ...(fromCredit > 0 ? [prisma.creditEntry.create({ data: { tradesmanId: t.id, amountPence: -fromCredit, reason: `Applied to invoice ${invoice.id}` } })] : []),
        prisma.leadCharge.updateMany({ where: { id: { in: charges.map((c) => c.id) } }, data: { status: "INVOICED", stripeInvoiceId: invoice.id, invoicedAt: new Date() } }),
      ]);
      const finalised = await s.invoices.finalizeInvoice(invoice.id!);
      await s.invoices.pay(finalised.id!).catch(() => undefined); // a failure is reported by the webhook
      results.push({ tradesmanId: t.id, total, fromCredit, invoiced: due, invoiceId: invoice.id });
    } catch (e) {
      console.error("[billing]", t.id, e);
      results.push({ tradesmanId: t.id, total, fromCredit: 0, invoiced: 0, error: String(e).slice(0, 200) });
    }
  }

  const suspended = await suspendOverdue();
  return { results, suspended };
}

/** Suspends tradesmen with lead fees unpaid for 15+ days after invoicing. */
export async function suspendOverdue() {
  const cutoff = new Date(Date.now() - OVERDUE_DAYS * 86_400_000);
  const overdue = await prisma.leadCharge.findMany({
    where: { status: { in: ["INVOICED", "FAILED"] }, invoicedAt: { lt: cutoff }, tradesman: { status: "APPROVED" } },
    select: { tradesmanId: true },
    distinct: ["tradesmanId"],
  });
  for (const o of overdue) {
    const t = await prisma.tradesmanProfile.update({
      where: { id: o.tradesmanId },
      data: { status: "SUSPENDED", reviewNote: "Lead fees are more than 15 days overdue. Update your card to restore your account." },
      include: { user: true },
    });
    await syncContact(t.user, { addTags: ["tradesman - suspended", "tradesman - overdue"], removeTags: ["tradesman - approved"] });
    await sendMail(
      t.user,
      "Your Builders Terminal account is suspended",
      `<p>Hi ${esc(t.user.firstName)},</p><p>We couldn't collect your lead fees and they're now more than ${OVERDUE_DAYS} days overdue, so your account is suspended and you won't receive new leads.</p><p>Please <a href="${appUrl("/tradesman/card")}">update your card</a>, then contact us on +44 7779 991313 to restore your account.</p>`,
    );
  }
  return overdue.length;
}

/** Called from the Stripe webhook when an invoice is paid or fails. */
export async function markInvoice(invoiceId: string, outcome: "PAID" | "FAILED") {
  const charges = await prisma.leadCharge.findMany({ where: { stripeInvoiceId: invoiceId }, include: { tradesman: { include: { user: true } } } });
  if (!charges.length) return;
  await prisma.leadCharge.updateMany({
    where: { stripeInvoiceId: invoiceId, status: { in: ["INVOICED", "FAILED"] } },
    data: outcome === "PAID" ? { status: "PAID", paidAt: new Date() } : { status: "FAILED" },
  });
  if (outcome === "FAILED") {
    const t = charges[0].tradesman;
    const total = charges.reduce((a, c) => a + c.amountPence, 0);
    await sendMail(
      t.user,
      "We couldn't take your lead fee payment",
      `<p>Hi ${esc(t.user.firstName)},</p><p>We tried to collect <strong>${money(total)}</strong> in lead fees but the payment didn't go through. Please <a href="${appUrl("/tradesman/card")}">update your card</a>. Accounts more than ${OVERDUE_DAYS} days overdue are suspended.</p>`,
    );
  }
}
