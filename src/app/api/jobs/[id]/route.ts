import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { matchJob } from "@/lib/jobs";
import { jobUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER", "ADMIN"]);
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || (user.role !== "ADMIN" && job.customerId !== user.id)) return fail("Job not found.", 404);

  const parsed = jobUpdateSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const updated = await prisma.job.update({ where: { id }, data: parsed.data });

  // Reopening a job sends it to any newly eligible tradesmen.
  if (parsed.data.status === "OPEN" && job.status !== "OPEN") await matchJob(id);
  return ok({ ok: true, job: { id: updated.id, status: updated.status } });
}
