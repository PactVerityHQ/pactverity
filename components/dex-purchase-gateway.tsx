"use client";

import { useCallback, useEffect, useState } from "react";

const PVTY_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const JUPITER_SWAP = "https://jup.ag/swap";

type MarketStatus = {
  status: "route_available" | "no_route" | "status_unavailable";
  routeAvailable: boolean;
  checkedAt: string;
  source: string;
  testQuote: null | { inputSol: string; outputPvty: string; priceImpactPct: string | null };
  note: string;
};

export function DexPurchaseGateway() {
  const [market, setMarket] = useState<MarketStatus | null>(null);
  const [copyState, setCopyState] = useState("Copy mint address");

  const refresh = useCallback(async () => {
    setMarket(null);
    try {
      const response = await fetch("/api/v1/market-status", { cache: "no-store" });
      const body = await response.json() as MarketStatus;
      setMarket(body);
    } catch {
      setMarket({
        status: "status_unavailable",
        routeAvailable: false,
        checkedAt: new Date().toISOString(),
        source: "Jupiter quote API",
        testQuote: null,
        note: "The independent Jupiter route check is temporarily unavailable. No public market route should be assumed while status cannot be verified.",
      });
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  async function copyMint() {
    try {
      await navigator.clipboard.writeText(PVTY_MINT);
      setCopyState("Mint copied");
    } catch {
      setCopyState("Select and copy the mint below");
    }
  }

  const stateClass = market?.routeAvailable ? "gateway-live" : market ? "gateway-locked" : "gateway-checking";
  const stateLabel = market?.routeAvailable ? "Jupiter route detected" : market ? "No Jupiter route detected" : "Checking Jupiter route";

  return (
    <div className={`dex-gateway ${stateClass}`}>
      <div className="gateway-head">
        <div><span className="gateway-signal" aria-hidden="true" /><strong>{stateLabel}</strong></div>
        <button type="button" onClick={() => void refresh()} disabled={!market}>Refresh market status</button>
      </div>
      <div className="gateway-body">
        <div className="gateway-copy">
          <p className="section-index">Official PVTY identity</p>
          <h2>Check the correct token—not a copied ticker.</h2>
          <p>The full mint below is the only canonical PVTY token. PactVerity does not operate a public sale. If a third-party route is detected, any proposed swap remains independent of this website.</p>
          <div className="gateway-mint"><span>Solana mint</span><code>{PVTY_MINT}</code><button type="button" onClick={() => void copyMint()}>{copyState}</button></div>
        </div>
        <div className="gateway-market">
          {!market ? <p role="status">Requesting an independent SOL-to-PVTY test quote…</p> : (
            <>
              <div className="gateway-market-status"><span>Jupiter status</span><strong>{market.routeAvailable ? "ROUTE AVAILABLE" : "ROUTE NOT DETECTED"}</strong></div>
              {market.testQuote ? <dl><div><dt>Test input</dt><dd>{market.testQuote.inputSol} SOL</dd></div><div><dt>Indicative output</dt><dd>{market.testQuote.outputPvty} PVTY</dd></div><div><dt>Price impact</dt><dd>{market.testQuote.priceImpactPct ?? "Not supplied"}%</dd></div></dl> : null}
              <p>{market.note}</p>
              <small>Checked {new Date(market.checkedAt).toLocaleString()} via {market.source}. This is an availability check, not a guaranteed executable price.</small>
            </>
          )}
        </div>
      </div>
      <div className="gateway-actions">
        {market?.routeAvailable
          ? <a className="button button-primary" href={JUPITER_SWAP} target="_blank" rel="noopener noreferrer">Open detected Jupiter route <span aria-hidden="true">↗</span></a>
          : <button className="button purchase-disabled" disabled type="button">No verified public route</button>}
      </div>
      <p className="gateway-instruction">A detected route is not an endorsement or guaranteed quote. If you choose to use an independent DEX, paste the complete mint, review minimum received and price impact, and approve only if the wallet simulation matches.</p>
    </div>
  );
}
