import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "PactVerity — Assurance for autonomous commerce",
    template: "%s | PactVerity",
  },
  description:
    "Operational Proof Engine v1, public Receipt API beta and deterministic simulator. The fixed 50 million PVTY supply is live on Solana with a liquidity-gated DEX buying gateway.",
  metadataBase: new URL("https://pactverity.com"),
  openGraph: {
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Run evidence checks, create and verify receipts, inspect the fixed-supply PVTY mint and use the official liquidity-gated DEX buying gateway.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Operational evidence tools, a verified fixed-supply PVTY mint and a liquidity-gated DEX buying gateway.",
  },
  formatDetection: { email: false, address: false, telephone: false },
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
