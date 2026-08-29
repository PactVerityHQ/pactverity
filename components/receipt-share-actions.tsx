"use client";

import { useState } from "react";

export function ReceiptShareActions({ digest }: { digest: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://pactverity.com/receipts/${digest}`;
  const title = `PactVerity public receipt ${digest.slice(0, 12)}…`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
      <button className="button button-dark" type="button" onClick={() => void copyLink()}>{copied ? "Link copied" : "Copy evidence link"}</button>
      <a className="text-link" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">Share on Telegram <span aria-hidden="true">↗</span></a>
      <a className="text-link" href={`https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">Share on Reddit <span aria-hidden="true">↗</span></a>
    </div>
  );
}
