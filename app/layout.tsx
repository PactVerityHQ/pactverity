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
    "A working deterministic Proof Engine for measurable digital services, with a Solana settlement protocol in development.",
  metadataBase: new URL("https://pactlayer.satoshishibatoken.chatgpt.site"),
  openGraph: {
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Run deterministic service-evidence checks and create portable cryptographic receipts.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PactLayer — Assurance for autonomous commerce",
    description: "Working evidence verification for measurable digital services; Solana settlement in development.",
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
