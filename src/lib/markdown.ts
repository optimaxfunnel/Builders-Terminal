import { Marked, type Tokens } from "marked";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type TocItem = { id: string; text: string; depth: number };

/** Render trusted (repo-authored) markdown, adding ids to headings and returning a table of contents. */
export function renderMarkdown(md: string) {
  const toc: TocItem[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, { tokens, depth, text }: Tokens.Heading) {
        const id = slugify(text);
        if (depth <= 3) toc.push({ id, text, depth });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
      },
      table(this: unknown, token: Tokens.Table) {
        const head = token.header.map((c) => `<th class="border-b border-line px-3 py-2 text-left font-medium text-ink">${c.text}</th>`).join("");
        const rows = token.rows
          .map((r) => `<tr>${r.map((c) => `<td class="border-b border-line px-3 py-2">${c.text}</td>`).join("")}</tr>`)
          .join("");
        return `<div class="my-4 overflow-x-auto"><table class="w-full text-[14px]"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
      },
    },
  });
  const html = marked.parse(md, { async: false }) as string;
  const words = md.split(/\s+/).length;
  return { html, toc, readingMinutes: Math.max(1, Math.round(words / 200)) };
}
