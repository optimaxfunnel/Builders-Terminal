import { prisma } from "@/lib/db";
import ActionButton from "@/components/ui/ActionButton";
import AddSubcategory from "./AddSubcategory";

export default async function AdminCategories() {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { subCategories: { orderBy: { sortOrder: "asc" }, include: { _count: { select: { jobs: true } } } }, _count: { select: { tradesmen: true, jobs: true } } },
  });
  return (
    <div className="space-y-4">
      <p className="text-[14px] text-muted">Subcategories appear in step 2 of the Post a Job wizard.</p>
      {cats.map((c) => (
        <section key={c.id} className="card p-5">
          <h2 className="text-[18px] font-normal text-ink">
            {c.name} <span className="text-[13px] text-muted">&middot; {c._count.tradesmen} tradesmen &middot; {c._count.jobs} jobs</span>
          </h2>
          <ul className="mt-3 divide-y divide-line text-[14px]">
            {c.subCategories.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-2">
                <span><span className="text-ink">{s.name}</span> <span className="text-muted">&ndash; {s.description}</span></span>
                {s._count.jobs === 0 ? (
                  <ActionButton url={`/api/admin/subcategories/${s.id}`} method="DELETE" className="btn-ghost px-2 py-1 text-[12px]" confirm={`Delete "${s.name}"?`} success="Deleted">Delete</ActionButton>
                ) : (
                  <span className="text-[12px] text-muted">{s._count.jobs} jobs</span>
                )}
              </li>
            ))}
          </ul>
          <AddSubcategory categoryId={c.id} />
        </section>
      ))}
    </div>
  );
}
