import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = z.object({ handled: z.boolean() }).safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  await prisma.contactMessage.update({ where: { id }, data: { handled: parsed.data.handled } }).catch(() => null);
  return ok();
}
