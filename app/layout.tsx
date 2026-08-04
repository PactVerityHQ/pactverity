import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "PactLayer — Assurance for autonomous commerce",
    template: "%s | PactLayer",
  },
  description:
    "Operational Proof Engine v1, public stateless Receipt API beta and deterministic scenario simulator. The fixed 50 million PACT supply is live on Solana; settlement programs and token sale are not deployed.",
  metadataBase: new URL("https://pactlayer.satoshishibatoken.chatgpt.site"),
  openGraph: {
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Run off-chain evidence checks, create and verify receipts, and inspect the verified fixed-supply PACT mint. No Solana settlement program or token sale is deployed.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Operational off-chain evidence tools and a verified fixed-supply PACT mint; Solana settlement and the PACT token sale are not deployed.",
  },
  formatDetection: { email: false, address: false, telephone: false },
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
