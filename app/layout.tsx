import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { organizationStructuredData, StructuredData, websiteStructuredData } from "../components/structured-data";
import { metadataFor, SITE_URL } from "../lib/seo";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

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
  category: "technology",
  creator: "PactVerity",
  publisher: "PactVerity",
  manifest: "/manifest.webmanifest",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  verification: {
    google: "bIF9q-lWwBKkvkFOJxJqgypz444Q_p21iUG_C8JBNMM",
  },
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
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <StructuredData data={[websiteStructuredData, organizationStructuredData]} />
        {children}
      </body>
    </html>
  );
}
