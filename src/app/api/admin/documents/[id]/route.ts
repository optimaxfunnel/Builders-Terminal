import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

/** Admin accepts or rejects a tradesman's document. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = z
    .object({ status: z.enum(["ACCEPTED", "REJECTED", "PENDING"]), note: z.string().trim().max(500).optional() })
    .safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const doc = await prisma.tradesmanDocument.findUnique({ where: { id } });
  if (!doc) return fail("Not found", 404);
  await prisma.tradesmanDocument.update({
    where: { id },
    data: { status: parsed.data.status, note: parsed.data.status === "REJECTED" ? parsed.data.note || "Not accepted" : null },
  });
  return ok();
}
