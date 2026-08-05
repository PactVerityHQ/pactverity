"use client";

import { useCallback, useEffect, useState } from "react";

const PVTY_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const JUPITER_SWAP = "https://jup.ag/swap";
const RAYDIUM_SWAP = "https://raydium.io/swap";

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
        note: "The independent Jupiter route check is temporarily unavailable. Raydium remains accessible so buyers can verify the official pool directly.",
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
  const stateLabel = market?.routeAvailable ? "Jupiter route detected" : market ? "Jupiter route pending" : "Checking Jupiter route";

  return (
    <div className={`dex-gateway ${stateClass}`}>
      <div className="gateway-head">
        <div><span className="gateway-signal" aria-hidden="true" /><strong>{stateLabel}</strong></div>
        <button type="button" onClick={() => void refresh()} disabled={!market}>Refresh market status</button>
      </div>
      <div className="gateway-body">
        <div className="gateway-copy">
          <p className="section-index">Official PVTY identity</p>
          <h2>Buy the correct token—not a copied ticker.</h2>
          <p>The full mint below is the only canonical PVTY token. The website never takes custody of buyer funds; any swap is quoted and signed through the selected independent DEX.</p>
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
        <a className="button button-lime" href={RAYDIUM_SWAP} target="_blank" rel="noopener noreferrer">Open Raydium <span aria-hidden="true">↗</span></a>
        {market?.routeAvailable
          ? <a className="button button-primary" href={JUPITER_SWAP} target="_blank" rel="noopener noreferrer">Buy on Jupiter <span aria-hidden="true">↗</span></a>
          : <button className="button purchase-disabled" disabled type="button">Jupiter activates after route detection</button>}
      </div>
      <p className="gateway-instruction">On Jupiter or Raydium, choose SOL as the input, paste the complete mint above as the output token, obtain a fresh quote, review minimum received and price impact, then approve only if the wallet simulation matches.</p>
    </div>
  );
}
