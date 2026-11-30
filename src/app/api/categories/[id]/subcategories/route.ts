import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid category", 400);
  const subs = await prisma.subCategory.findMany({
    where: { categoryId: id },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, description: true },
  });
  return ok(subs);
}
