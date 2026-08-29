import { absoluteUrl, DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/seo";

type JsonLdValue = Record<string, unknown> | Array<Record<string, unknown>>;

export function StructuredData({ data }: { data: JsonLdValue }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: ["Pact Verity", "PVTY"],
  description: DEFAULT_DESCRIPTION,
  inLanguage: "en-GB",
};

export const organizationStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: absoluteUrl("/token/pactverity-token.png"),
  email: "contact@pactverity.com",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "technical enquiries",
    email: "contact@pactverity.com",
    availableLanguage: "English",
  },
  knowsAbout: [
    "AI agent verification",
    "API service-level verification",
    "deterministic evidence checks",
    "cryptographic assurance receipts",
  ],
  sameAs: [
    "https://www.youtube.com/@PactVerityHQ",
    "https://t.me/PactVerityCommunity",
    "https://www.reddit.com/user/PactVerityHQ/",
    "https://github.com/PactVerityHQ",
    "https://www.producthunt.com/products/pactverity",
  ],
};

export const publicReceiptDatasetStructuredData = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${SITE_URL}/activity#dataset`,
  name: "PactVerity Public Receipt Activity",
  description:
    "A privacy-minimised public dataset of voluntarily published PactVerity receipt summaries, including receipt digests, outcomes, engine versions, check counts and timestamps.",
  url: absoluteUrl("/activity"),
  creator: { "@id": `${SITE_URL}/#organization` },
  isAccessibleForFree: true,
  license: absoluteUrl("/terms"),
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "application/json",
    contentUrl: absoluteUrl("/api/v1/public-receipts"),
  },
};

export function techArticleStructuredData(options: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: options.headline,
    description: options.description,
    datePublished: options.datePublished,
    dateModified: options.dateModified ?? options.datePublished,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: absoluteUrl(options.path),
    image: absoluteUrl("/og-seo-2026.png"),
    inLanguage: "en-GB",
  };
}

export const proofEngineStructuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/proof-engine#software`,
  name: "PactVerity Proof Engine",
  url: absoluteUrl("/proof-engine"),
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "AI service evidence verification",
  operatingSystem: "Web",
  browserRequirements: "Requires a modern browser with JavaScript enabled",
  description:
    "A free browser-based engine that checks supplied API and digital-service evidence against explicit rules and creates portable SHA-256 receipts.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "GBP",
  },
  featureList: [
    "Latency threshold checks",
    "Uptime threshold checks",
    "Data freshness checks",
    "SHA-256 output commitments",
    "Portable receipt export and verification",
    "Optional Solana wallet signature verification",
  ],
};

export const receiptRescueStructuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/receipt-rescue#software`,
  name: "PactVerity Receipt Rescue",
  url: absoluteUrl("/receipt-rescue"),
  applicationCategory: "GameApplication",
  applicationSubCategory: "AI evidence verification training game",
  operatingSystem: "Web",
  browserRequirements: "Requires a modern browser with JavaScript enabled",
  description: "A free five-round browser game for learning to distinguish valid, failed and tampered AI-service evidence receipts.",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
  featureList: ["Five simulated receipt investigations", "SLA-failure classification", "Integrity-mismatch detection", "Points-only local scoring", "Shareable challenge and result links"],
};

export const evidenceObservatoryStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${SITE_URL}/observatory#application`,
  name: "PactVerity Evidence Observatory",
  url: absoluteUrl("/observatory"),
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "AI evidence transparency dashboard",
  operatingSystem: "Web",
  description: "A public dashboard that exposes PactVerity system health, receipt activity, market-route status, claim boundaries and challenge routes.",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
};

export const integrationLabStructuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/lab#software`,
  name: "PactVerity Receipt Integration Lab",
  url: absoluteUrl("/lab"),
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "AI service evidence verification",
  operatingSystem: "Web",
  description: "An interactive laboratory for running disclosed known-answer scenarios against the PactVerity Receipt API beta.",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
};

export const verificationHubStructuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${SITE_URL}/insights/ai-agent-verification#hub`,
  name: "AI Agent Verification Resource Hub",
  description: "Technical guides, tools, benchmark data and implementation resources for verifiable AI-agent and API-service outcomes.",
  url: absoluteUrl("/insights/ai-agent-verification"),
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: ["AI agent verification", "AI agent audit trails", "API SLA verification", "cryptographic receipts"],
  hasPart: [
    "/insights/ai-agent-audit-trail",
    "/insights/verifiable-ai-service-receipts",
    "/insights/api-sla-verification",
    "/insights/deterministic-vs-ai-evaluation",
    "/insights/cryptographic-receipt-anatomy",
    "/benchmark",
    "/research",
    "/proof-engine",
  ].map((path) => ({ "@type": "WebPage", url: absoluteUrl(path) })),
};

export const benchmarkDatasetStructuredData = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${SITE_URL}/research#dataset`,
  name: "PactVerity AI Agent Evidence Benchmark v0.1",
  description: "Three first-party known-answer scenarios for reproducible deterministic AI-service receipt evaluation.",
  url: absoluteUrl("/research"),
  creator: { "@id": `${SITE_URL}/#organization` },
  datePublished: "2026-08-21",
  dateModified: "2026-08-22",
  version: "0.1",
  license: "https://creativecommons.org/licenses/by/4.0/",
  isAccessibleForFree: true,
  keywords: ["AI agent verification", "AI agent audit trail", "API SLA verification", "deterministic receipts"],
  distribution: [
    { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absoluteUrl("/research/ai-agent-evidence-benchmark-v0.1.json") },
    { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: absoluteUrl("/research/ai-agent-evidence-benchmark-v0.1.csv") },
  ],
};

export function publicReceiptStructuredData(receipt: {
  payloadHash: string;
  outcome: "pass" | "fail";
  engineVersion: string;
  checksPassed: number;
  checksFailed: number;
  signatureStatus: "unsigned" | "valid";
  receiptIssuedAt: string;
  submittedAt: string;
}) {
  const pageUrl = absoluteUrl(`/receipts/${receipt.payloadHash}`);
  return {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    "@id": `${pageUrl}#receipt-summary`,
    name: `PactVerity public receipt ${receipt.payloadHash}`,
    description: `Privacy-minimised public summary of a voluntarily published PactVerity ${receipt.outcome.toUpperCase()} receipt produced by engine ${receipt.engineVersion}.`,
    url: pageUrl,
    identifier: receipt.payloadHash,
    dateCreated: receipt.receiptIssuedAt,
    datePublished: receipt.submittedAt,
    creator: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/activity#dataset` },
    encodingFormat: "application/json",
    associatedMedia: {
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: absoluteUrl(`/api/v1/public-receipts/${receipt.payloadHash}`),
    },
    about: [
      `Outcome: ${receipt.outcome}`,
      `Checks passed: ${receipt.checksPassed}`,
      `Checks failed: ${receipt.checksFailed}`,
      `Signature status: ${receipt.signatureStatus}`,
    ],
  };
}

export const tokenVerificationStructuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${SITE_URL}/token-verification#dossier`,
  name: "PVTY Token Verification Dossier",
  description: "Canonical PVTY identity, token-authority, market, holder-concentration and external-profile evidence for independent verification.",
  url: absoluteUrl("/token-verification"),
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: {
    "@type": "Thing",
    name: "PactVerity (PVTY)",
    identifier: "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML",
    sameAs: [
      "https://dexscreener.com/solana/LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt",
      "https://www.geckoterminal.com/solana/pools/LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt",
      "https://solscan.io/token/8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML",
    ],
  },
};

export const receiptChallengeStructuredData = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${SITE_URL}/receipt-challenge#dataset`,
  name: "PactVerity Receipt Challenge Public Leaderboard",
  description: "A public register of independently reproduced PactVerity receipt benchmark submissions, published only after verification.",
  url: absoluteUrl("/receipt-challenge"),
  creator: { "@id": `${SITE_URL}/#organization` },
  isAccessibleForFree: true,
  license: absoluteUrl("/terms"),
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "application/json",
    contentUrl: absoluteUrl("/api/v1/receipt-challenge"),
  },
};

export const phantomReadinessStructuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${SITE_URL}/phantom-readiness#report`,
  name: "PVTY Phantom Readiness Report",
  description: "Evidence-led PVTY readiness reporting covering identity alignment, token authorities, concentration, liquidity, organic activity and external product evidence.",
  url: absoluteUrl("/phantom-readiness"),
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/token-verification#dossier` },
};

export function breadcrumbStructuredData(
  name: string,
  path: string,
  parent?: { name: string; path: string },
) {
  const items = [
    { "@type": "ListItem", position: 1, name: "PactVerity", item: `${SITE_URL}/` },
  ];

  if (parent) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: parent.name,
      item: absoluteUrl(parent.path),
    });
  }

  items.push({
    "@type": "ListItem",
    position: items.length + 1,
    name,
    item: absoluteUrl(path),
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}
