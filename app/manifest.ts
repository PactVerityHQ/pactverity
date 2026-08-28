import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PactVerity - AI Service Verification",
    short_name: "PactVerity",
    description:
      "Evidence verification, deterministic checks and portable receipts for AI agents, APIs and digital services.",
    start_url: "/",
    display: "standalone",
    background_color: "#05070b",
    theme_color: "#0b43ff",
    lang: "en-GB",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/token/pactverity-token.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
