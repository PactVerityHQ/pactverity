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
    "PactVerity is a live public MVP with an operational Proof Engine, Receipt API beta, deterministic simulator, finalized 50 million PVTY supply and official DEX gateway.",
  metadataBase: new URL("https://pactverity.com"),
  openGraph: {
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Use the live evidence stack, inspect the finalized PVTY mint and access independent Raydium/Jupiter markets through the official DEX gateway.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Live PactVerity evidence tools, a verified fixed-supply PVTY mint and an official independent-market DEX gateway.",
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
