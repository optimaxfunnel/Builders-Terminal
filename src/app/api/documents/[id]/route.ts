import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";

/** View a document. Only its owner and admins can open it. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const doc = await prisma.tradesmanDocument.findUnique({ where: { id }, include: { file: true, tradesman: { select: { userId: true } } } });
  if (!doc?.file || (user.role !== "ADMIN" && doc.tradesman.userId !== user.id)) return fail("Not found", 404);
  return new Response(new Uint8Array(doc.file.data), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${doc.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Remove a document. Tradesmen can only remove their own documents that haven't been accepted yet. */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const doc = await prisma.tradesmanDocument.findUnique({ where: { id }, include: { tradesman: { select: { userId: true } } } });
  if (!doc || (user.role !== "ADMIN" && doc.tradesman.userId !== user.id)) return fail("Not found", 404);
  if (user.role !== "ADMIN" && doc.status === "ACCEPTED") return fail("Accepted documents can't be removed. Upload a newer one instead.", 409);
  await prisma.tradesmanDocument.delete({ where: { id } });
  return ok();
}
