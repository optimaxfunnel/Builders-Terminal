export type AreaPage = {
  slug: string;
  navLabel: string; // footer label
  h1: string;
  metaTitle: string;
  description: string;
  categoryId: number; // pre-selected in the embedded Post a Job wizard
  location: string;
  body: string; // markdown
};

export type AdviceArticle = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  section: "guides" | "safety" | "working" | "hub";
  icon: "planning" | "regs" | "permitted" | "hiring" | "pricing" | "electric" | "gas" | "co" | "contract" | "dispute" | "noise" | "trust";
  readingMinutes?: number; // computed if omitted
  body: string; // markdown; every "## " heading becomes a Contents entry
};
