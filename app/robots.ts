import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/owner/"],
    },
    host: "https://pactverity.com",
    sitemap: "https://pactverity.com/sitemap.xml",
  };
}
