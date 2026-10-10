import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://ember-and-oak.handsinthesmoke.com";
  return [
    "",
    "/menu",
    "/order",
    "/catering",
    "/events",
    "/find-us",
    "/our-story",
    "/contact",
  ].map((path, i) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-10-09"),
    changeFrequency: (i < 2 ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: i === 0 ? 1 : i < 4 ? 0.9 : 0.7,
  }));
}
