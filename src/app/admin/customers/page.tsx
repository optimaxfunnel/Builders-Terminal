import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import SearchBox from "@/components/admin/SearchBox";

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const list = await prisma.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ email: { contains: q } }, { lastName: { contains: q } }, { firstName: { contains: q } }] } : {}) },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { jobs: true } } },
  });
  return (
    <div className="card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-normal text-ink">Customers</h2>
        <SearchBox placeholder="Search name or email…" />
      </div>
      {list.length === 0 ? (
        <p className="py-8 text-center text-[14px] text-muted">No customers found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-ink">
                <th className="py-2 font-medium">Name</th><th className="py-2 font-medium">Email</th><th className="py-2 font-medium">Jobs</th><th className="py-2 font-medium">Account</th><th className="py-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id} className="border-b border-line">
                  <td className="py-2">{u.firstName} {u.lastName}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2">{u._count.jobs}</td>
                  <td className="py-2">{u.passwordHash ? "Registered" : <span className="text-muted">Guest</span>}</td>
                  <td className="py-2">{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
