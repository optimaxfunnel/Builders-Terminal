import type { Metadata } from "next";
import { renderMarkdown } from "@/lib/markdown";
import { TERMS } from "@/content/legal";

export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  const { html } = renderMarkdown(TERMS);
  return (
    <main className="bg-page py-12">
      <article className="container-bt max-w-[900px]">
        <div className="card p-6 md:p-10">
          <h1 className="text-[30px] font-medium text-ink">Terms and Conditions</h1>
          <div className="prose-bt mt-4" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
    </main>
  );
}
