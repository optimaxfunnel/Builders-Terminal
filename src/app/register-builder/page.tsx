import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession, homeFor } from "@/lib/auth";
import TradesmanWizard from "./TradesmanWizard";

export const metadata: Metadata = {
  title: "Tradesman Sign Up",
  description: "Join Builders Terminal as a tradesman. Free for 14 days, then £20/month.",
  alternates: { canonical: "/register-builder" },
};

export default async function RegisterBuilderPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <main className="bg-page py-12">
      <div className="container-bt max-w-[900px]">
        <div className="card p-6 md:p-10">
          <TradesmanWizard categories={categories} />
        </div>
      </div>
    </main>
  );
}
