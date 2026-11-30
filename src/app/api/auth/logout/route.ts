import { endSession } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  await endSession();
  return ok();
}
