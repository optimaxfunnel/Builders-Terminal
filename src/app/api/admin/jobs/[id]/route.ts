import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const { id } = await params;
  await prisma.job.delete({ where: { id } }).catch(() => null);
  return ok();
}
