import type { Metadata } from "next";
import { renderMarkdown } from "@/lib/markdown";
import { PRIVACY } from "@/content/legal";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" } };

export default function PrivacyPage() {
  const { html } = renderMarkdown(PRIVACY);
  return (
    <main className="bg-page py-12">
      <article className="container-bt max-w-[900px]">
        <div className="card p-6 md:p-10">
          <h1 className="text-[30px] font-medium text-ink">Privacy Notice</h1>
          <div className="prose-bt mt-4" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
    </main>
  );
}
