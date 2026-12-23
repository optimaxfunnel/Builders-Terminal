import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { chatNotesSchema } from "@/lib/validation";

/** Admin: extra facts for the chat assistant, added to what it already knows. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = chatNotesSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const value = parsed.data.notes;
  await prisma.setting.upsert({ where: { key: "chat.notes" }, update: { value }, create: { key: "chat.notes", value } });
  return ok();
}
