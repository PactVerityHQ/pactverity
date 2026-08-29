"use client";

import { useEffect, useState } from "react";

type MarketStatus = { status: string; routeAvailable: boolean; checkedAt: string; source: string; note: string };

export function PublicCampaignDashboard() {
  const [market, setMarket] = useState<MarketStatus | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/v1/market-status", { cache: "no-store" });
        const result = await response.json() as MarketStatus;
        if (active) setMarket(result);
      } catch { if (active) setMarket(null); }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const routeLabel = market?.routeAvailable ? "ROUTE DETECTED" : market ? "NO ROUTE DETECTED" : "CHECKING";
  return (
    <div className="campaign-dashboard" aria-live="polite">
      <article className="campaign-dashboard-lead"><span>Live market route</span><strong>{routeLabel}</strong><p>{market?.note ?? "Requesting a fresh read-only route check."}</p><small>{market?.checkedAt ? `Checked ${new Date(market.checkedAt).toLocaleString("en-GB")}` : "Live check pending"}</small></article>
      <article><span>Proof Engine</span><strong>V1 LIVE</strong><p>Public deterministic evidence evaluation and receipt export.</p></article>
      <article><span>Receipt API</span><strong>BETA LIVE</strong><p>Public creation, verification, OpenAPI and known-answer health surfaces.</p></article>
      <article><span>Public evidence register</span><strong>OPEN</strong><p>Challenge submissions remain unverified until their public evidence is independently reproduced.</p></article>
      <article><span>PVTY supply</span><strong>50,000,000</strong><p>Fixed Solana supply; mint and freeze authorities removed.</p></article>
      <article><span>Independent audit</span><strong>PENDING</strong><p>Internal testing and health checks are not an external security audit.</p></article>
    </div>
  );
}
