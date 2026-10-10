import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/track-order", "/track-booking"],
    },
    sitemap: "https://ember-and-oak.handsinthesmoke.com/sitemap.xml",
  };
}
