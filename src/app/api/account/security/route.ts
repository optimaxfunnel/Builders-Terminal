import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, endSession, startSession } from "@/lib/auth";
import { syncContact } from "@/lib/ghl";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

/** PATCH: email preferences. */
export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const parsed = z.object({ marketingOptIn: z.boolean() }).safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  await prisma.user.update({ where: { id: user.id }, data: { marketingOptIn: parsed.data.marketingOptIn } });
  await syncContact(user, parsed.data.marketingOptIn ? { addTags: ["marketing opt-in"] } : { removeTags: ["marketing opt-in"] });
  return ok();
}

/** POST: sign out of every device (this one gets a fresh session). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const updated = await prisma.user.update({ where: { id: user.id }, data: { sessionVersion: { increment: 1 } } });
  await startSession(updated);
  return ok({ ok: true, message: "You've been signed out on all other devices." });
}

/**
 * DELETE: close the account. Personal details are removed; job records are kept without anything
 * that identifies the person (see the privacy notice). Tradesman documents and card references are deleted.
 */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  if (user.role === "ADMIN") return fail("Admin accounts can't be closed here.", 403);
  const parsed = z
    .object({ password: z.string().optional(), confirm: z.literal("DELETE", { errorMap: () => ({ message: 'Type DELETE to confirm' }) }) })
    .safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  if (user.passwordHash && !(await bcrypt.compare(parsed.data.password ?? "", user.passwordHash))) {
    return fail("Password is incorrect.", 422, { password: "Password is incorrect" });
  }

  const anon = `deleted-${user.id}@deleted.invalid`;
  await prisma.$transaction(async (tx) => {
    await tx.job.updateMany({ where: { customerId: user.id }, data: { contactName: "Deleted user", contactPhone: "" } });
    if (user.tradesman) {
      await tx.tradesmanDocument.deleteMany({ where: { tradesmanId: user.tradesman.id } });
      await tx.tradesmanProfile.update({
        where: { id: user.tradesman.id },
        data: {
          status: "SUSPENDED",
          description: null, businessAddress: null, tradingName: null, registeredCompanyName: null, companyNumber: null,
          gasSafeNumber: null, electricalNumber: null,
          stripePaymentMethodId: null, cardBrand: null, cardLast4: null, cardExpMonth: null, cardExpYear: null,
        },
      });
    }
    await tx.authToken.deleteMany({ where: { userId: user.id } });
    await tx.user.update({
      where: { id: user.id },
      data: {
        email: anon, firstName: "Deleted", lastName: "user", phone: null, passwordHash: null,
        emailVerifiedAt: null, marketingOptIn: false, sessionVersion: { increment: 1 },
      },
    });
  });
  await syncContact(user, { addTags: ["account deleted"], removeTags: ["marketing opt-in"] });
  await endSession();
  return ok({ ok: true, redirect: "/" });
}
