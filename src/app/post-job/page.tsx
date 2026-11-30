import type { Metadata } from "next";
import JobWizard from "@/components/jobs/JobWizard";
import { wizardData } from "@/lib/wizard-data";

export const metadata: Metadata = {
  title: "Post a Job",
  description: "Post your job for free and we'll find local tradesmen for you.",
  alternates: { canonical: "/post-job" },
};

export default async function PostJobPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const { categories, prefill } = await wizardData();
  const initial = categories.find((c) => String(c.id) === category)?.id;
  return (
    <main className="bg-page py-12">
      <div className="container-bt max-w-[900px]">
        <div className="card p-6 md:p-10">
          <JobWizard categories={categories} initialCategoryId={initial} user={prefill} source="post-job" />
        </div>
      </div>
    </main>
  );
}
