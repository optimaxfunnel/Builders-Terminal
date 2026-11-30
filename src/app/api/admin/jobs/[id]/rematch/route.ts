import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";
import { matchJob } from "@/lib/jobs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const { id } = await params;
  const created = await matchJob(id);
  return ok({ ok: true, created });
}
