import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

const schema = z.object({
  active: z.boolean().optional(),
  extendTrialDays: z.number().int().min(1).max(365).optional(),
  subscriptionStatus: z.enum(["TRIALING", "ACTIVE", "PAST_DUE", "CANCELED"]).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const t = await prisma.tradesmanProfile.findUnique({ where: { id } });
  if (!t) return fail("Not found", 404);

  const d = parsed.data;
  const data: Record<string, unknown> = {};
  if (d.active !== undefined) data.active = d.active;
  if (d.subscriptionStatus) data.subscriptionStatus = d.subscriptionStatus;
  if (d.extendTrialDays) {
    const base = Math.max(Date.now(), new Date(t.trialEndsAt).getTime());
    data.trialEndsAt = new Date(base + d.extendTrialDays * 86_400_000);
    if (t.subscriptionStatus !== "ACTIVE") data.subscriptionStatus = "TRIALING";
  }
  await prisma.tradesmanProfile.update({ where: { id }, data });
  return ok();
}
