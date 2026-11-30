import type { MetadataRoute } from "next";
import { ADVICE } from "@/content/advice";
import { AREA_PAGES } from "@/content/areas";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL || "http://localhost:3000";
  const paths = [
    "", "/advice", "/post-job", "/start-builder", "/register-builder", "/contact-us", "/how-it-works",
    "/privacy-policy", "/terms", "/login", "/register",
    ...ADVICE.map((a) => `/${a.slug}`),
    ...AREA_PAGES.map((a) => `/${a.slug}`),
  ];
  return paths.map((p) => ({ url: base + p, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
