import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { runBilling } from "@/lib/fees";

const pounds = z.coerce.number().min(0).max(500);
const schema = z.object({
  fees: z.object({ SMALL: pounds, MEDIUM: pounds, LARGE: pounds, MAJOR: pounds }),
  shortlistLimit: z.coerce.number().int().min(1).max(10),
});

/** Admin: lead fees per job size (in pounds) and the shortlist limit. Applies to jobs posted from now on. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const rows = [
    ...Object.entries(parsed.data.fees).map(([size, gbp]) => ({ key: `fee.${size}`, value: String(Math.round(gbp * 100)) })),
    { key: "shortlist.limit", value: String(parsed.data.shortlistLimit) },
  ];
  await prisma.$transaction(rows.map((r) => prisma.setting.upsert({ where: { key: r.key }, update: { value: r.value }, create: r })));
  return ok();
}

/** Admin: run the weekly billing now. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const r = await runBilling();
  const invoiced = r.results.filter((x) => x.invoiceId).length;
  const skipped = r.results.filter((x) => x.error);
  return ok({
    ok: true,
    message: `Billing run done: ${invoiced} invoice(s) created${skipped.length ? `, ${skipped.length} skipped (${skipped[0].error})` : ""}, ${r.suspended} account(s) suspended for overdue fees.`,
  });
}
