import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { lookupPostcode, normalisePostcode } from "@/lib/postcode";
import { tradesmanProfileSchema, tradesmanStepSchemas } from "@/lib/validation";

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const body = await readJson(req);
  const parsed = tradesmanProfileSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);
  const refined = tradesmanStepSchemas[2].safeParse(body);
  if (!refined.success) return zodFail(refined.error);
  const d = parsed.data;

  const postcode = normalisePostcode(d.postcode)!;
  const t = user.tradesman;
  const geo = postcode !== t.postcode || t.lat == null ? await lookupPostcode(postcode) : { lat: t.lat, lng: t.lng! };
  const cats = await prisma.category.findMany({ where: { id: { in: d.categoryIds } }, select: { id: true } });
  if (!cats.length) return fail("Choose at least one trade", 422, { categoryIds: "Choose at least one trade" });
  const blank = (v?: string) => (v && v.trim() ? v.trim() : null);

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { phone: d.phone } }),
    prisma.tradesmanProfile.update({
      where: { id: t.id },
      data: {
        description: blank(d.description),
        businessAddress: blank(d.businessAddress),
        town: blank(d.town),
        postcode,
        lat: geo?.lat ?? null,
        lng: geo?.lng ?? null,
        maxDistanceMiles: d.maxDistanceMiles,
        businessType: d.businessType,
        tradingName: blank(d.tradingName),
        registeredCompanyName: blank(d.registeredCompanyName),
        companyNumber: blank(d.companyNumber),
      },
    }),
    prisma.tradesmanCategory.deleteMany({ where: { tradesmanId: t.id } }),
    prisma.tradesmanCategory.createMany({ data: cats.map((c) => ({ tradesmanId: t.id, categoryId: c.id })) }),
  ]);
  return ok();
}
