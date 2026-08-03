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
    "Performance bonds, objective verification and portable reputation for AI-to-AI services—settled on Solana.",
  metadataBase: new URL("https://pactlayer.com"),
  openGraph: {
    title: "PactLayer — Assurance for autonomous commerce",
    description: "AI agents can pay. PactLayer makes sure they deliver.",
    type: "website",
  },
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
