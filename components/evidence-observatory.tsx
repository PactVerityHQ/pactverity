"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Health = { status: string; engineVersion?: string; checkedAt?: string; selfTest?: { status?: string; receiptChecksPassed?: number; receiptHash?: string } };
type QuotePoint = { inputSol: string; outputPvty: string; effectiveRateDeteriorationPct: string | null };
type Market = {
  status: string;
  routeAvailable: boolean;
  checkedAt: string;
  source: string;
  note: string;
  quoteLadder?: QuotePoint[];
  pool?: {
    source: string;
    url: string;
    priceUsd: string | null;
    liquidityUsd: number | null;
    circulatingMarketCapUsd: number | null;
    fullyDilutedValuationUsd: number | null;
    volume24hUsd: number | null;
    transactions24h: { buys: number | null; sells: number | null };
  } | null;
};
type Activity = { submissions: number; passed: number; failed: number; walletSigned: number };
type Programme = {
  developerApplications: { records: number; distinctProposals: number; selected: number; verified: number };
  designPartnerInquiries: { records: number; selected: number; verified: number };
};
type ObservatoryState = { health: Health; market: Market; activity: Activity; programme: Programme | null; loadedAt: string };

const money = (value: number | null | undefined, maximumFractionDigits = 0) => value === null || value === undefined
  ? "Unavailable"
  : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits }).format(value);

function statusClass(value: string) {
  return value === "operational" || value === "pass" || value === "route_available" ? "is-positive" : value === "no_route" ? "is-neutral" : "is-warning";
}

export function EvidenceObservatory() {
  const [state, setState] = useState<ObservatoryState | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const [healthResponse, marketResponse, activityResponse, programmeResponse] = await Promise.all([
        fetch("/api/v1/health", { cache: "no-store" }), fetch("/api/v1/market-status", { cache: "no-store" }), fetch("/api/v1/public-receipts", { cache: "no-store" }), fetch("/api/v1/programme-status", { cache: "no-store" }),
      ]);
      const health = await healthResponse.json() as Health;
      const market = await marketResponse.json() as Market;
      const activityBody = await activityResponse.json() as { ok?: boolean; activity?: Activity };
      const programmeBody = await programmeResponse.json() as { ok?: boolean; programme?: Programme };
      if (!activityBody.ok || !activityBody.activity) throw new Error("Evidence data unavailable");
      setState({ health, market, activity: activityBody.activity, programme: programmeBody.ok && programmeBody.programme ? programmeBody.programme : null, loadedAt: new Date().toISOString() });
      setError(programmeBody.ok && programmeBody.programme ? "" : "The aggregate programme feed is temporarily unavailable; the remaining evidence is current.");
    } catch { setError("One or more live evidence sources are temporarily unavailable. Use the direct source links below."); }
  }, []);
  useEffect(() => {
    const initial = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(refresh, 60_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [refresh]);
  if (!state && !error) return <div className="observatory-loading" role="status">Loading live evidence sources…</div>;
  return <div className="observatory-console" aria-live="polite">
    <div className="observatory-bar"><div><span>Evidence Observatory</span><strong>Live, bounded sources</strong></div><button type="button" onClick={() => void refresh()}>Refresh evidence</button></div>
    {error ? <p className="observatory-error" role="alert">{error}</p> : null}
    {state ? <><div className="observatory-grid">
      <article><span>Known-answer health</span><strong className={statusClass(state.health.status)}>{state.health.status.replaceAll("_", " ")}</strong><p>{state.health.selfTest?.receiptChecksPassed ?? 0} deterministic receipt checks passed in the current self-test.</p><small>Engine {state.health.engineVersion ?? "unreported"}</small></article>
      <article><span>Independent market route</span><strong className={statusClass(state.market.status)}>{state.market.status.replaceAll("_", " ")}</strong><p>{state.market.note}</p><small>Source: {state.market.source}</small></article>
      <article><span>Pool liquidity</span><strong>{money(state.market.pool?.liquidityUsd)}</strong><p>Current two-sided USD liquidity reported for the canonical Raydium pool.</p><small>{state.market.pool?.source ?? "Pool index unavailable"}</small></article>
      <article><span>24-hour pool activity</span><strong>{money(state.market.pool?.volume24hUsd)}</strong><p>{state.market.pool?.transactions24h.buys === null || state.market.pool?.transactions24h.buys === undefined ? "Transaction counts unavailable from the active pool source." : `${state.market.pool.transactions24h.buys} buys / ${state.market.pool.transactions24h.sells ?? "unavailable"} sells reported by the pool index.`}</p><small>Transactions are not unique investors</small></article>
      <article><span>Circulating value</span><strong>{money(state.market.pool?.circulatingMarketCapUsd)}</strong><p>Live USD price multiplied by 5,000,000 disclosed circulating PVTY.</p><small>Not the fully diluted valuation</small></article>
      <article><span>Fully diluted valuation</span><strong>{money(state.market.pool?.fullyDilutedValuationUsd)}</strong><p>Live USD price multiplied by the fixed 50,000,000 PVTY supply.</p><small>Not treasury cash or project value</small></article>
      <article><span>Voluntary public receipts</span><strong>{state.activity.submissions}</strong><p>{state.activity.passed} pass / {state.activity.failed} fail / {state.activity.walletSigned} wallet-signed.</p><small>Not customers, revenue or unique users</small></article>
      <article><span>Builder proposals</span><strong>{state.programme?.developerApplications.distinctProposals ?? "Unavailable"}</strong><p>{state.programme ? `${state.programme.developerApplications.records} application records; ${state.programme.developerApplications.selected} selected; ${state.programme.developerApplications.verified} verified.` : "The aggregate programme source could not be read."}</p><small>Applications are not integrations</small></article>
      <article><span>Verified external benchmark runs</span><strong className="is-neutral">0</strong><p>The register remains at zero until a third party publishes reproducible evidence.</p><small>No endorsement or audit claimed</small></article>
    </div>
    {state.market.quoteLadder?.length ? <div className="observatory-market-detail"><div><span>Fresh route-depth ladder</span><strong>Execution cost rises with order size</strong></div><table className="data-table responsive-data-table"><caption className="sr-only">Current SOL to PVTY quote ladder</caption><thead><tr><th>Input</th><th>Quoted PVTY</th><th>Rate deterioration</th></tr></thead><tbody>{state.market.quoteLadder.map((point) => <tr key={point.inputSol}><th data-label="Input">{point.inputSol} SOL</th><td data-label="Quoted PVTY">{point.outputPvty} PVTY</td><td data-label="Rate deterioration">{point.effectiveRateDeteriorationPct ?? "Unavailable"}%</td></tr>)}</tbody></table><p>Quotes are read-only snapshots, not guaranteed execution prices. Obtain and review a new wallet quote before any swap.</p></div> : null}
    <div className="observatory-foot"><span>Dashboard refreshed {new Date(state.loadedAt).toLocaleString("en-GB")}</span><div><Link href="/api/v1/health">Health JSON</Link><Link href="/api/v1/market-status">Market JSON</Link><Link href="/api/v1/token-supply">Supply JSON</Link><Link href="/api/v1/programme-status">Programme JSON</Link><Link href="/api/v1/public-receipts">Receipt JSON</Link>{state.market.pool?.url ? <a href={state.market.pool.url} target="_blank" rel="noopener noreferrer">Pool chart</a> : null}</div></div></> : null}
  </div>;
}
