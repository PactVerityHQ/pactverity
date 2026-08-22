"use client";

import { useCallback, useEffect, useState } from "react";

type Health = { status: string; engineVersion?: string; checkedAt?: string; selfTest?: { status?: string; receiptChecksPassed?: number; receiptHash?: string } };
type Market = { status: string; routeAvailable: boolean; checkedAt: string; source: string; note: string };
type Activity = { submissions: number; passed: number; failed: number; walletSigned: number };
type ObservatoryState = { health: Health; market: Market; activity: Activity; loadedAt: string };

function statusClass(value: string) {
  return value === "operational" || value === "pass" || value === "route_available" ? "is-positive" : value === "no_route" ? "is-neutral" : "is-warning";
}

export function EvidenceObservatory() {
  const [state, setState] = useState<ObservatoryState | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const [healthResponse, marketResponse, activityResponse] = await Promise.all([
        fetch("/api/v1/health", { cache: "no-store" }), fetch("/api/v1/market-status", { cache: "no-store" }), fetch("/api/v1/public-receipts", { cache: "no-store" }),
      ]);
      const health = await healthResponse.json() as Health;
      const market = await marketResponse.json() as Market;
      const activityBody = await activityResponse.json() as { ok?: boolean; activity?: Activity };
      if (!activityBody.ok || !activityBody.activity) throw new Error("Activity data unavailable");
      setState({ health, market, activity: activityBody.activity, loadedAt: new Date().toISOString() }); setError("");
    } catch { setError("One or more live evidence sources are temporarily unavailable. Use the direct source links below."); }
  }, []);
  useEffect(() => { void refresh(); const timer = window.setInterval(refresh, 60_000); return () => window.clearInterval(timer); }, [refresh]);
  if (!state && !error) return <div className="observatory-loading" role="status">Loading live evidence sources…</div>;
  return <div className="observatory-console" aria-live="polite">
    <div className="observatory-bar"><div><span>Evidence Observatory</span><strong>Live, bounded sources</strong></div><button type="button" onClick={() => void refresh()}>Refresh evidence</button></div>
    {error ? <p className="observatory-error" role="alert">{error}</p> : null}
    {state ? <><div className="observatory-grid">
      <article><span>Known-answer health</span><strong className={statusClass(state.health.status)}>{state.health.status.replaceAll("_", " ")}</strong><p>{state.health.selfTest?.receiptChecksPassed ?? 0} deterministic receipt checks passed in the current self-test.</p><small>Engine {state.health.engineVersion ?? "unreported"}</small></article>
      <article><span>Independent market route</span><strong className={statusClass(state.market.status)}>{state.market.status.replaceAll("_", " ")}</strong><p>{state.market.note}</p><small>Source: {state.market.source}</small></article>
      <article><span>Voluntary public receipts</span><strong>{state.activity.submissions}</strong><p>{state.activity.passed} pass / {state.activity.failed} fail / {state.activity.walletSigned} wallet-signed.</p><small>Not customers, revenue or unique users</small></article>
      <article><span>Verified external benchmark runs</span><strong className="is-neutral">0</strong><p>The register remains at zero until a third party publishes reproducible evidence.</p><small>No endorsement or audit claimed</small></article>
    </div><div className="observatory-foot"><span>Dashboard refreshed {new Date(state.loadedAt).toLocaleString("en-GB")}</span><div><a href="/api/v1/health">Health JSON</a><a href="/api/v1/market-status">Market JSON</a><a href="/api/v1/public-receipts">Receipt JSON</a></div></div></> : null}
  </div>;
}
