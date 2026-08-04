import type { MetadataRoute } from "next";

const baseUrl = "https://pactlayer.satoshishibatoken.chatgpt.site";
const routes = ["", "/protocol", "/technology", "/technology/solana", "/proof-engine", "/use-cases", "/token", "/buy", "/roadmap", "/whitepaper", "/developers", "/security", "/faq", "/about", "/risks", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-08-04"),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
