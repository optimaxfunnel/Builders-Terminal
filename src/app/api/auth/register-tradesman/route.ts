import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { sendVerifyEmail } from "@/lib/auth-emails";
import { syncContact } from "@/lib/ghl";
import { lookupPostcode, normalisePostcode } from "@/lib/postcode";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { tradesmanSchema, tradesmanStepSchemas } from "@/lib/validation";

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
          status: "INCOMPLETE",
          onboardingStep: 4, // account, business and trades are done; next: checks, then card
          categories: { create: categories.map((c) => ({ categoryId: c.id })) },
        },
      },
    },
  });

  await startSession(user);
  await syncContact(user, { addTags: ["tradesman - incomplete"] });
  const radius = d.maxDistanceMiles >= 25 ? "25+" : d.maxDistanceMiles;
  await sendMail(
    user,
    "Welcome to Builders Terminal: two quick steps left",
    `<p>Hi ${esc(d.firstName)},</p><p>Thanks for joining Builders Terminal. It's free to join, and you only pay for a lead when a customer shortlists you.</p>
     <p>To start getting jobs within ${radius} miles of ${esc(postcode)}, finish these steps:</p>
     <ol><li>Upload your photo ID and public liability insurance (plus Gas Safe or electrical registration if you do that work).</li><li>Add a payment card for future lead fees. Nothing is charged now.</li></ol>
     <p><a href="${appUrl("/tradesman")}">Finish my sign-up</a></p><p>We'll review your details and email you once you're approved.</p>`,
  );
  await sendVerifyEmail(user);
  return ok({ ok: true, redirect: "/tradesman?welcome=1" }, 201);
}
