import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";

/** A job photo. Visible to the job's customer, admins, and tradesmen who received the lead. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const p = await prisma.jobPhoto.findUnique({ where: { id }, include: { job: { select: { customerId: true, id: true } } } });
  if (!p) return fail("Not found", 404);
  let allowed = user.role === "ADMIN" || p.job.customerId === user.id;
  if (!allowed && user.tradesman) {
    allowed = Boolean(await prisma.jobLead.findFirst({ where: { jobId: p.job.id, tradesmanId: user.tradesman.id }, select: { id: true } }));
  }
  if (!allowed) return fail("Not found", 404);
  return new Response(new Uint8Array(p.data), {
    headers: { "Content-Type": p.mimeType, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const p = await prisma.jobPhoto.findUnique({ where: { id }, include: { job: { select: { customerId: true } } } });
  if (!p || (user.role !== "ADMIN" && p.job.customerId !== user.id)) return fail("Not found", 404);
  await prisma.jobPhoto.delete({ where: { id } });
  return ok();
}
