import type { Metadata, Viewport } from "next";
import { organizationStructuredData, StructuredData, websiteStructuredData } from "../components/structured-data";
import { metadataFor, SITE_URL } from "../lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  ...metadataFor({
    title: "PactVerity - AI Service Verification for Autonomous Commerce",
    description:
      "Verify measurable AI-agent, API and digital-service delivery with deterministic checks and portable cryptographic receipts from PactVerity's live Proof Engine.",
    path: "/",
    absoluteTitle: true,
  }),
  title: {
    default: "PactVerity - AI Service Verification for Autonomous Commerce",
    template: "%s | PactVerity",
  },
  metadataBase: new URL("https://pactverity.com"),
  applicationName: "PactVerity",
  alternates: {
    canonical: `${SITE_URL}/`,
    types: {
      "application/atom+xml": `${SITE_URL}/feed.xml`,
    },
  },
  category: "technology",
  creator: "PactVerity",
  publisher: "PactVerity",
  manifest: "/manifest.webmanifest",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  other: {
    "geo.region": "GB",
    "content-language": "en-GB",
    "og:see_also": `${SITE_URL}/whitepaper`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <head>
        <meta name="google-site-verification" content="bIF9q-lWwBKkvkFOJxJqgypz444Q_p21iUG_C8JBNMM" />
        <meta name="google-site-verification" content="pCLzvixBQYfT2h0ff8PkVq3SR-wXKziktR41udYLneM" />
      </head>
      <body>
        <StructuredData data={[websiteStructuredData, organizationStructuredData]} />
        {children}
      </body>
    </html>
  );
}
