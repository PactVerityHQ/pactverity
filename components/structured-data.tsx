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
    "https://x.com/PactVerityHQ",
    "https://www.instagram.com/pactverityhq/",
    "https://www.facebook.com/profile.php?id=61593334054073",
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
