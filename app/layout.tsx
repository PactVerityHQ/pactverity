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
    "Operational Proof Engine v1, public stateless Receipt API beta and deterministic scenario simulator. The fixed 50 million PVTY supply is live on Solana; settlement programs and token sale are not deployed.",
  metadataBase: new URL("https://pactverity.com"),
  openGraph: {
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Run off-chain evidence checks, create and verify receipts, and inspect the verified fixed-supply PVTY mint. No Solana settlement program or token sale is deployed.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Operational off-chain evidence tools and a verified fixed-supply PVTY mint; Solana settlement and the PVTY token sale are not deployed.",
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
