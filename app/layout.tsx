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
    "Operational Proof Engine v1, public stateless Receipt API beta and deterministic scenario simulator. Solana settlement, the PACT mint and token sale are not deployed.",
  metadataBase: new URL("https://pactlayer.satoshishibatoken.chatgpt.site"),
  openGraph: {
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Run off-chain evidence checks, create and verify receipts through a public beta API, and inspect synthetic scenarios. No Solana value layer or token sale is deployed.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Operational off-chain evidence tools and synthetic simulation; Solana settlement and the PACT token sale are not deployed.",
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
