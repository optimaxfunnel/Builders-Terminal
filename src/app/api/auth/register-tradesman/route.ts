import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { lookupPostcode, normalisePostcode } from "@/lib/postcode";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { tradesmanSchema, tradesmanStepSchemas } from "@/lib/validation";

const TRIAL_DAYS = 14;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) return fail("Too many sign-ups. Please try again later.", 429);
  const body = await readJson(req);
  const parsed = tradesmanSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);
  const step2 = tradesmanStepSchemas[2].safeParse(body);
  if (!step2.success) return zodFail(step2.error);
  const d = parsed.data;

  if (await prisma.user.findUnique({ where: { email: d.email } })) {
    return fail("Email already exists.", 409, { email: "Email already exists" });
  }
  const categories = await prisma.category.findMany({ where: { id: { in: d.categoryIds } }, select: { id: true } });
  if (!categories.length) return fail("Choose at least one trade", 422, { categoryIds: "Choose at least one trade" });

  const postcode = normalisePostcode(d.postcode)!;
  const geo = await lookupPostcode(postcode);
  const blank = (v?: string) => (v && v.trim() ? v.trim() : null);

  const user = await prisma.user.create({
    data: {
      role: "TRADESMAN",
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      phone: d.phone,
      passwordHash: await bcrypt.hash(d.password, 10),
      tradesman: {
        create: {
          description: blank(d.description),
          businessAddress: blank(d.businessAddress),
          town: blank(d.town) ?? geo?.area ?? null,
          postcode,
          lat: geo?.lat,
          lng: geo?.lng,
          maxDistanceMiles: d.maxDistanceMiles,
          businessType: d.businessType,
          tradingName: blank(d.tradingName),
          registeredCompanyName: blank(d.registeredCompanyName),
          companyNumber: blank(d.companyNumber),
          trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
          categories: { create: categories.map((c) => ({ categoryId: c.id })) },
        },
      },
    },
  });

  await startSession(user);
  await sendMail(
    d.email,
    "Welcome to Builders Terminal: your 14-day free trial has started",
    `<p>Hi ${esc(d.firstName)},</p><p>Thanks for joining. You'll get an email whenever a matching job is posted within ${d.maxDistanceMiles >= 25 ? "25+" : d.maxDistanceMiles} miles of ${esc(postcode)}.</p><p>Your free trial runs for ${TRIAL_DAYS} days. After that, membership is £20/month.</p><p><a href="${appUrl("/tradesman")}">View your leads</a></p>`,
  );
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    await sendMail(process.env.ADMIN_NOTIFY_EMAIL, `New tradesman: ${d.firstName} ${d.lastName}`, `<p>${esc(d.email)} &middot; ${esc(postcode)}</p><p><a href="${appUrl("/admin/tradesmen")}">View in admin</a></p>`);
  }
  return ok({ ok: true, redirect: "/tradesman?welcome=1" }, 201);
}
