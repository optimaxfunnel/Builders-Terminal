import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { ADVICE, ADVICE_BY_SLUG } from "@/content/advice";
import { AREA_BY_SLUG, AREA_PAGES } from "@/content/areas";
import { renderMarkdown } from "@/lib/markdown";
import AdviceSubnav from "@/components/advice/AdviceSubnav";
import AdviceIcon from "@/components/advice/AdviceIcon";
import JobWizard from "@/components/jobs/JobWizard";
import { wizardData } from "@/lib/wizard-data";

// Serves both the advice articles and the area landing pages from root-level slugs,
// which keeps the URLs identical to the reference site.
export function generateStaticParams() {
  return [...ADVICE, ...AREA_PAGES].map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = ADVICE_BY_SLUG[slug] ?? AREA_BY_SLUG[slug];
  if (!page) return {};
  return {
    title: { absolute: `${page.metaTitle} | Builders Terminal` },
    description: page.description,
    alternates: { canonical: `/${slug}` },
  };
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const advice = ADVICE_BY_SLUG[slug];
  if (advice) return <AdviceArticlePage slug={slug} />;
  const area = AREA_BY_SLUG[slug];
  if (area) return <AreaPage slug={slug} />;
  notFound();
}

function AdviceArticlePage({ slug }: { slug: string }) {
  const a = ADVICE_BY_SLUG[slug];
  const { html, toc, readingMinutes } = renderMarkdown(a.body);
  const related = ADVICE.filter((x) => x.slug !== slug && x.section === a.section).slice(0, 3);
  return (
    <main className="bg-page">
      <AdviceSubnav />
      <AdviceIcon icon={a.icon} size="lg" className="h-[220px] md:h-[300px]" />
      <div className="container-bt grid gap-6 py-10 md:grid-cols-[280px_1fr]">
        <aside className="md:sticky md:top-28 md:self-start">
          <nav aria-label="Contents" className="card p-5">
            <h2 className="mb-3 text-[18px] font-normal text-ink">Contents</h2>
            <ul className="space-y-1.5 text-[14px]">
              {toc.filter((t) => t.depth === 2).map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-brand hover:underline">{t.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="card p-6 md:p-8">
          <h1 className="text-[30px] font-medium text-ink">{a.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-[13px] text-brand"><Clock className="h-3.5 w-3.5" /> Reading time: {readingMinutes} minute{readingMinutes === 1 ? "" : "s"}</p>
          <div className="prose-bt mt-4" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-8 rounded-[4px] bg-brand-light/20 p-5">
            <p className="text-ink">Ready to get started? Post your job for free and we&apos;ll find local tradesmen for you.</p>
            <Link href="/post-job" className="btn-primary mt-3">Post Your Job</Link>
          </div>
          {related.length > 0 && (
            <div className="mt-8 border-t border-line pt-6">
              <h2 className="mb-3 text-[18px] font-normal text-ink">Related advice</h2>
              <ul className="space-y-1">
                {related.map((r) => (
                  <li key={r.slug}><Link className="text-brand hover:underline" href={`/${r.slug}`}>{r.title}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}

async function AreaPage({ slug }: { slug: string }) {
  const p = AREA_BY_SLUG[slug];
  const { categories, prefill } = await wizardData();
  const { html } = renderMarkdown(p.body);
  return (
    <main className="bg-page py-10">
      <div className="container-bt">
        <div className="card p-6 md:p-10">
          <JobWizard heading={p.h1} categories={categories} initialCategoryId={p.categoryId} user={prefill} source={`area:${p.slug}`} />
        </div>
        <article className="card prose-bt mt-8 p-6 md:p-10" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </main>
  );
}
