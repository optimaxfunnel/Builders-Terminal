import { getSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { createJob, JobError } from "@/lib/jobs";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { jobSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`job:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return fail("You've posted a lot of jobs recently. Please try again later.", 429);
  }
  const parsed = jobSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);

  const session = await getSession();
  try {
    const r = await createJob(parsed.data, session?.uid);
    return ok({ ok: true, reference: r.job.reference, id: r.job.id, matched: r.matched, accountExists: r.accountExists, loggedIn: r.loggedIn, note: r.note }, 201);
  } catch (e) {
    if (e instanceof JobError) return fail(e.message, 422, e.field ? { [e.field]: e.message } : undefined);
    console.error(e);
    return fail("Something went wrong posting your job. Please try again.", 500);
  }
}
