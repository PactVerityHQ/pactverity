"use client";

import { useState } from "react";

declare global {
  interface Window {
    solana?: { isPhantom?: boolean; isSolflare?: boolean };
    phantom?: { solana?: unknown };
  }
}

export function TokenReadiness() {
  const [result, setResult] = useState<"idle" | "detected" | "missing">("idle");

  function checkWallet() {
    setResult(window.solana || window.phantom?.solana ? "detected" : "missing");
  }

  return (
    <div className="readiness-card">
      <div>
        <p className="section-index">Read-only check</p>
        <h3>Is a Solana wallet available?</h3>
        <p>This checks your browser only. It does not connect your wallet, request a signature or send a transaction.</p>
      </div>
      <button className="button button-dark" type="button" onClick={checkWallet}>Check wallet readiness</button>
      <div className="readiness-result" aria-live="polite">
        {result === "idle" && <span>Nothing has been checked yet.</span>}
        {result === "detected" && <span className="result-good">Wallet provider detected. No connection was requested.</span>}
        {result === "missing" && <span>No compatible browser wallet was detected. You can still read the launch guide.</span>}
      </div>
    </div>
  );
}
