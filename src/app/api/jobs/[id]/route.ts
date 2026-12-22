import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { jobUpdateSchema } from "@/lib/validation";

/** Customer edits the job text, closes it, or reopens it (if nobody has been hired). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER"]);
  if (!user) return fail("Please log in.", 401);
  const parsed = jobUpdateSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const job = await prisma.job.findFirst({ where: { id, customerId: user.id } });
  if (!job) return fail("Not found.", 404);

  const { status, closedReason, ...text } = parsed.data;
  if (status === "OPEN" && job.hiredLeadId) return fail("You've hired someone for this job, so it can't be reopened.", 409);

  await prisma.$transaction([
    prisma.job.update({
      where: { id },
      data: { ...text, ...(status ? { status, closedReason: status === "CLOSED" ? closedReason ?? null : null } : {}) },
    }),
    ...(status === "CLOSED"
      ? [prisma.jobLead.updateMany({ where: { jobId: id, status: { in: ["SENT", "INTERESTED", "SHORTLISTED"] } }, data: { status: "NOT_SELECTED" } })]
      : []),
  ]);
  return ok();
}
