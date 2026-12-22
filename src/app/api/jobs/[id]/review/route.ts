import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { contactDetailsIn } from "@/lib/market";

const schema = z.object({
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  body: z.string().trim().min(20, "Please write at least 20 characters").max(1000, "Reviews are limited to 1,000 characters"),
  workStarted: z.literal(true, { errorMap: () => ({ message: "Reviews can be left once work has started or you've paid a deposit" }) }),
});

/**
 * Customer reviews the tradesman they hired through the platform (once work has started or money was
 * paid). One review per job; it can be edited later.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER"]);
  if (!user) return fail("Please log in.", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: { id, customerId: user.id },
    include: { review: true, leads: { where: { status: "HIRED" }, include: { tradesman: { include: { user: true } } } } },
  });
  if (!job) return fail("Not found.", 404);
  const hired = job.leads[0];
  if (!hired) return fail("You can review a tradesman once you've marked them as hired.", 409);
  if (contactDetailsIn(parsed.data.body)) return fail("Please don't include phone numbers, emails or links in your review.", 422, { body: "Remove contact details" });

  const data = { rating: parsed.data.rating, body: parsed.data.body };
  if (job.review) {
    await prisma.review.update({ where: { id: job.review.id }, data });
  } else {
    await prisma.review.create({ data: { ...data, jobId: job.id, tradesmanId: hired.tradesmanId } });
    await sendMail(
      hired.tradesman.user,
      `New ${parsed.data.rating}-star review`,
      `<p>Hi ${esc(hired.tradesman.user.firstName)},</p><p>${esc(user.firstName)} left you a review for <strong>${esc(job.title)}</strong>.</p><p><a href="${appUrl("/tradesman/reviews")}">Read it and reply</a></p>`,
    );
  }
  return ok();
}
