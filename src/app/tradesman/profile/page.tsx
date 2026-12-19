import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser(["TRADESMAN"]);
  const t = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { userId: user.id }, include: { categories: true } });
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <div className="card p-5 md:p-6">
      <h2 className="mb-4 text-[20px] font-normal text-ink">Business profile</h2>
      <ProfileForm
        categories={categories}
        initial={{
          phone: user.phone ?? "",
          description: t.description ?? "",
          businessAddress: t.businessAddress ?? "",
          town: t.town ?? "",
          postcode: t.postcode ?? "",
          maxDistanceMiles: String(t.maxDistanceMiles),
          businessType: t.businessType ?? "",
          tradingName: t.tradingName ?? "",
          registeredCompanyName: t.registeredCompanyName ?? "",
          companyNumber: t.companyNumber ?? "",
          categoryIds: t.categories.map((c) => c.categoryId),
        }}
      />
    </div>
  );
}
