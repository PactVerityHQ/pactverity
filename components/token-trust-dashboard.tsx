"use client";

import { useCallback, useEffect, useState } from "react";

type Snapshot = {
  checkedAt: string;
  authorities: { mintAuthorityDisabled: boolean; freezeAuthorityDisabled: boolean; metadataMutable: boolean | null };
  concentration: { holderCount: number | null; tokenAccountCount: number | null; top10Percentage: number | null; largestHolderPercentage: number | null; controlledNonCirculatingPercentage: number | null; declaredCirculatingAllocationPercentage: number; topHolders: Array<{ rank: number; tokenAccount: string | null; owner: string | null; balancePvty: number | null; supplyPercentage: number | null; label: string; classification: string }> };
  liquidity: { usd: number | null; totalMarketLiquidityUsd: number | null; valuationUsd: number | null; liquidityToValuationPercentage: number | null; lpLockedPercentage: number | null; lpControl: string };
  activity: { volumeUsd: Record<string, number> | null; transactions: Record<string, { buys?: number; sells?: number }> | null; uniqueTraders24h: number | null; netBuyers24h: number | null; organicVolume24hUsd: number | null; organicScore: number | null; organicScoreLabel: string | null };
  profiles: { jupiter: { status: string; indexedName: string | null; indexedSymbol: string | null }; rugcheck: { status: string }; coinGecko: { status: string } };
  interpretation: { identity: string };
};

const money = (value: number | null) => value === null ? "Unavailable" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const number = (value: number | null) => value === null ? "Unavailable" : new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

export function TokenTrustDashboard() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/token-trust", { cache: "no-store" });
      if (!response.ok) throw new Error("Trust endpoint unavailable");
      setSnapshot(await response.json() as Snapshot);
      setError("");
    } catch {
      setError("The live trust snapshot is temporarily unavailable. No current status should be assumed.");
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 60_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [load]);

  if (error) return <div className="activity-state" role="alert">{error}</div>;
  if (!snapshot) return <div className="activity-state" role="status">Loading current on-chain and market evidence…</div>;

  const h24 = snapshot.activity.transactions?.h24;
  const metadataAligned = snapshot.profiles.jupiter.status === "aligned" && snapshot.profiles.rugcheck.status === "aligned";
  return <div className="trust-dashboard" aria-live="polite">
    <div className="trust-stats">
      <article><span>Mint authority</span><strong>{snapshot.authorities.mintAuthorityDisabled ? "REMOVED" : "CHECK"}</strong><small>Independent public report</small></article>
      <article><span>Freeze authority</span><strong>{snapshot.authorities.freezeAuthorityDisabled ? "REMOVED" : "CHECK"}</strong><small>Independent public report</small></article>
      <article><span>Holders</span><strong>{number(snapshot.concentration.holderCount)}</strong><small>Jupiter indexed count</small></article>
      <article><span>Controlled non-circulating</span><strong>{snapshot.concentration.controlledNonCirculatingPercentage === null ? "Unavailable" : `${snapshot.concentration.controlledNonCirculatingPercentage}%`}</strong><small>Five disclosed treasury and vesting accounts</small></article>
      <article><span>Top 10 concentration</span><strong>{snapshot.concentration.top10Percentage === null ? "Unavailable" : `${snapshot.concentration.top10Percentage}%`}</strong><small>Includes disclosed project-controlled accounts</small></article>
      <article><span>Liquidity</span><strong>{money(snapshot.liquidity.usd)}</strong><small>{snapshot.liquidity.liquidityToValuationPercentage === null ? "Ratio unavailable" : `${snapshot.liquidity.liquidityToValuationPercentage}% of displayed valuation`}</small></article>
      <article><span>24h traders</span><strong>{number(snapshot.activity.uniqueTraders24h)}</strong><small>{h24 ? `${h24.buys ?? 0} buys / ${h24.sells ?? 0} sells` : "Transaction count unavailable"}</small></article>
      <article><span>Organic Score</span><strong>{snapshot.activity.organicScore ?? "Unavailable"}</strong><small>{snapshot.activity.organicScoreLabel ?? "Jupiter heuristic"}</small></article>
      <article><span>Profile identity</span><strong>{metadataAligned ? "ALIGNED" : "ACTION NEEDED"}</strong><small>{snapshot.profiles.jupiter.indexedName ?? "Jupiter unavailable"} / {snapshot.profiles.jupiter.indexedSymbol ?? "—"}</small></article>
    </div>
    <div className={`trust-alert ${metadataAligned ? "trust-alert-good" : "trust-alert-warn"}`}>
      <strong>{metadataAligned ? "Checked profiles are aligned." : "Legacy metadata remains visible in third-party indexes."}</strong>
      <p>{snapshot.interpretation.identity}</p>
    </div>
    <div className="activity-table-wrap">
      <table className="data-table responsive-data-table"><caption className="sr-only">Largest current PVTY token accounts with disclosed classifications</caption><thead><tr><th>Rank</th><th>Classification</th><th>Owner</th><th>Balance</th><th>Supply</th></tr></thead><tbody>{snapshot.concentration.topHolders.slice(0, 10).map((holder) => <tr key={`${holder.rank}-${holder.tokenAccount}`}><th scope="row" data-label="Rank">{holder.rank}</th><td data-label="Classification"><strong>{holder.label}</strong><br /><small>{holder.classification}</small></td><td data-label="Owner"><code className="wallet-value">{holder.owner ?? "Unavailable"}</code></td><td data-label="Balance">{number(holder.balancePvty)} PVTY</td><td data-label="Supply">{holder.supplyPercentage === null ? "Unavailable" : `${holder.supplyPercentage}%`}</td></tr>)}</tbody></table>
    </div>
    <div className="trust-footer"><span>Checked {new Date(snapshot.checkedAt).toLocaleString("en-GB")}</span><button type="button" onClick={() => void load()}>Refresh evidence</button></div>
  </div>;
}
