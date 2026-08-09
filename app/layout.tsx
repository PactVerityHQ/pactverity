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
    "PactVerity is a public evidence-verification MVP with an operational Proof Engine, Receipt API beta, deterministic simulator and a finalized 50 million PVTY supply.",
  metadataBase: new URL("https://pactverity.com"),
  openGraph: {
    title: "PactVerity — Assurance for autonomous commerce",
    description: "Use the evidence stack, inspect the finalized PVTY mint and review PactVerity's current technical and organisational status.",
    type: "website",
    images: [{ url: "/og.png", width: 1733, height: 909, alt: "PactVerity evidence verification system" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PactVerity — Assurance for autonomous commerce",
    description: "PactVerity evidence tools, a verified fixed-supply PVTY mint and transparent project status.",
    images: ["/og.png"],
  },
  formatDetection: { email: false, address: false, telephone: false },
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
