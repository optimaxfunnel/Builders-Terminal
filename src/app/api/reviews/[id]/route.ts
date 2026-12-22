import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { contactDetailsIn } from "@/lib/market";

/** PATCH: the reviewed tradesman replies (public), or an admin hides/shows the review. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN", "ADMIN"]);
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return fail("Not found", 404);

  if (user.role === "ADMIN") {
    const p = z.object({ status: z.enum(["PUBLISHED", "HIDDEN"]) }).safeParse(await readJson(req));
    if (!p.success) return zodFail(p.error);
    await prisma.review.update({ where: { id }, data: { status: p.data.status } });
    return ok();
  }

  if (review.tradesmanId !== user.tradesman?.id) return fail("Not found", 404);
  const p = z.object({ reply: z.string().trim().min(5, "Write a short reply").max(1000) }).safeParse(await readJson(req));
  if (!p.success) return zodFail(p.error);
  if (contactDetailsIn(p.data.reply)) return fail("Replies can't include phone numbers, emails or links.", 422, { reply: "Remove contact details" });
  await prisma.review.update({ where: { id }, data: { reply: p.data.reply, repliedAt: new Date() } });
  return ok();
}
