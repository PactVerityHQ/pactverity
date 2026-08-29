import type { MetadataRoute } from "next";

const baseUrl = "https://pactverity.com";
const latestRelease = "2026-08-29T20:01:31.000Z";
const routes = [
  { path: "", changeFrequency: "weekly", priority: 1, lastModified: latestRelease },
  { path: "/proof-engine", changeFrequency: "weekly", priority: 0.95 },
  { path: "/receipt-rescue", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-08-22T09:30:00.000Z" },
  { path: "/observatory", changeFrequency: "daily", priority: 0.96, lastModified: "2026-08-22T12:00:00.000Z" },
  { path: "/lab", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-08-22T12:00:00.000Z" },
  { path: "/reviews", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-08-22T12:00:00.000Z" },
  { path: "/diligence", changeFrequency: "daily", priority: 0.92, lastModified: "2026-08-28T12:00:00.000Z" },
  { path: "/proof-programme", changeFrequency: "weekly", priority: 0.94, lastModified: "2026-08-22T13:00:00.000Z" },
  { path: "/protocol", changeFrequency: "monthly", priority: 0.9 },
  { path: "/technology", changeFrequency: "weekly", priority: 0.9 },
  { path: "/use-cases", changeFrequency: "monthly", priority: 0.85 },
  { path: "/developers", changeFrequency: "monthly", priority: 0.85, lastModified: latestRelease },
  { path: "/benchmark", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-08-28T07:49:32.915Z" },
  { path: "/research", changeFrequency: "monthly", priority: 0.9, lastModified: latestRelease },
  { path: "/build", changeFrequency: "weekly", priority: 0.9, lastModified: latestRelease },
  { path: "/integrations", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-08-22T05:51:19.811Z" },
  { path: "/partners", changeFrequency: "weekly", priority: 0.88 },
  { path: "/whitepaper", changeFrequency: "monthly", priority: 0.85, lastModified: latestRelease },
  { path: "/activity", changeFrequency: "daily", priority: 0.8, lastModified: latestRelease },
  { path: "/technology/solana", changeFrequency: "monthly", priority: 0.8 },
  { path: "/token", changeFrequency: "weekly", priority: 0.8 },
  { path: "/token-allocation", changeFrequency: "weekly", priority: 0.85, lastModified: latestRelease },
  { path: "/liquidity-policy", changeFrequency: "weekly", priority: 0.88, lastModified: latestRelease },
  { path: "/buy", changeFrequency: "daily", priority: 0.75 },
  { path: "/security", changeFrequency: "monthly", priority: 0.75 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.75 },
  { path: "/roadmap", changeFrequency: "monthly", priority: 0.7 },
  { path: "/project-brief", changeFrequency: "weekly", priority: 0.85 },
  { path: "/community", changeFrequency: "monthly", priority: 0.7 },
  { path: "/watch", changeFrequency: "weekly", priority: 0.85 },
  { path: "/transparency", changeFrequency: "daily", priority: 0.9, lastModified: latestRelease },
  { path: "/token-verification", changeFrequency: "daily", priority: 0.92, lastModified: latestRelease },
  { path: "/phantom-readiness", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-08-29T10:35:00.000Z" },
  { path: "/receipt-challenge", changeFrequency: "daily", priority: 0.94, lastModified: "2026-08-29T10:35:00.000Z" },
  { path: "/developer-adoption", changeFrequency: "daily", priority: 0.94, lastModified: "2026-08-29T11:39:57.688Z" },
  { path: "/insights", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-08-21T22:00:00.000Z" },
  { path: "/insights/ai-agent-verification", changeFrequency: "weekly", priority: 0.95, lastModified: "2026-08-22T09:30:00.000Z" },
  { path: "/insights/verifiable-ai-service-receipts", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/ai-agent-audit-trail", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/api-sla-verification", changeFrequency: "monthly", priority: 0.85 },
  { path: "/insights/deterministic-vs-ai-evaluation", changeFrequency: "monthly", priority: 0.82 },
  { path: "/insights/cryptographic-receipt-anatomy", changeFrequency: "monthly", priority: 0.82 },
  { path: "/insights/ai-agent-evidence-benchmark-2026", changeFrequency: "monthly", priority: 0.88, lastModified: "2026-08-21T22:00:00.000Z" },
  { path: "/updates", changeFrequency: "weekly", priority: 0.7, lastModified: latestRelease },
  { path: "/media", changeFrequency: "monthly", priority: 0.65, lastModified: "2026-08-29T10:35:00.000Z" },
  { path: "/contact", changeFrequency: "monthly", priority: 0.65 },
  { path: "/about", changeFrequency: "monthly", priority: 0.65 },
  { path: "/risks", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => {
    const entry: MetadataRoute.Sitemap[number] = {
      url: route.path ? `${baseUrl}${route.path}` : `${baseUrl}/`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    };

    if ("lastModified" in route) entry.lastModified = new Date(route.lastModified);
    return entry;
  });
}
