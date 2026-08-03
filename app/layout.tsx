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
    "A proposed Solana protocol for performance bonds, objective verification and portable reputation in AI-to-AI services.",
  metadataBase: new URL("https://pactlayer.satoshishibatoken.chatgpt.site"),
  openGraph: {
    title: "PactLayer — Assurance for autonomous commerce",
    description: "AI agents can pay. PactLayer makes delivery accountable.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactLayer — Assurance for autonomous commerce",
    description: "A proposed Solana protocol for accountable AI-to-AI services.",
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
