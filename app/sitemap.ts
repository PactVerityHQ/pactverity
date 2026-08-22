import type { MetadataRoute } from "next";

const baseUrl = "https://pactverity.com";
const routes = [
  { path: "", changeFrequency: "weekly", priority: 1, lastModified: "2026-08-21T22:00:00.000Z" },
  { path: "/proof-engine", changeFrequency: "weekly", priority: 0.95 },
  { path: "/receipt-rescue", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-08-22T09:30:00.000Z" },
  { path: "/protocol", changeFrequency: "monthly", priority: 0.9 },
  { path: "/technology", changeFrequency: "weekly", priority: 0.9 },
  { path: "/use-cases", changeFrequency: "monthly", priority: 0.85 },
  { path: "/developers", changeFrequency: "monthly", priority: 0.85 },
  { path: "/benchmark", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-08-22T09:30:00.000Z" },
  { path: "/research", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-08-22T05:51:19.811Z" },
  { path: "/build", changeFrequency: "weekly", priority: 0.9 },
  { path: "/integrations", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-08-22T05:51:19.811Z" },
  { path: "/partners", changeFrequency: "weekly", priority: 0.88 },
  { path: "/whitepaper", changeFrequency: "monthly", priority: 0.85 },
  { path: "/activity", changeFrequency: "daily", priority: 0.8 },
  { path: "/technology/solana", changeFrequency: "monthly", priority: 0.8 },
  { path: "/token", changeFrequency: "weekly", priority: 0.8 },
  { path: "/token-allocation", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-08-21T23:00:00.000Z" },
  { path: "/buy", changeFrequency: "daily", priority: 0.75 },
  { path: "/security", changeFrequency: "monthly", priority: 0.75 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.75 },
  { path: "/roadmap", changeFrequency: "monthly", priority: 0.7 },
  { path: "/project-brief", changeFrequency: "weekly", priority: 0.85 },
  { path: "/community", changeFrequency: "monthly", priority: 0.7 },
  { path: "/watch", changeFrequency: "weekly", priority: 0.85 },
  { path: "/transparency", changeFrequency: "daily", priority: 0.9 },
  { path: "/insights", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-08-21T22:00:00.000Z" },
  { path: "/insights/ai-agent-verification", changeFrequency: "weekly", priority: 0.95, lastModified: "2026-08-22T09:30:00.000Z" },
  { path: "/insights/verifiable-ai-service-receipts", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/ai-agent-audit-trail", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/api-sla-verification", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/deterministic-vs-ai-evaluation", changeFrequency: "monthly", priority: 0.82 },
  { path: "/insights/cryptographic-receipt-anatomy", changeFrequency: "monthly", priority: 0.82 },
  { path: "/insights/ai-agent-evidence-benchmark-2026", changeFrequency: "monthly", priority: 0.88, lastModified: "2026-08-21T22:00:00.000Z" },
  { path: "/updates", changeFrequency: "weekly", priority: 0.7 },
  { path: "/media", changeFrequency: "monthly", priority: 0.65 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.65 },
  { path: "/about", changeFrequency: "monthly", priority: 0.65 },
  { path: "/risks", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: route.path ? `${baseUrl}${route.path}` : `${baseUrl}/`,
    lastModified: new Date("lastModified" in route ? route.lastModified : "2026-08-17T18:00:00.000Z"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
