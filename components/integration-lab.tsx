"use client";

import { useState } from "react";

const scenarios = {
  healthy: { label: "Healthy service", input: { agreementId: "public-lab-healthy-v1", serviceName: "Public lab healthy service", providerReference: "simulated-provider", buyerReference: "public-lab", issuedAt: "2026-08-22T00:00:00.000Z", criteria: { maxLatencyMs: 800, minUptimeBps: 9950, maxFreshnessSeconds: 120, expectedOutputSha256: "" }, evidence: { measuredLatencyMs: 642, uptimeBps: 9988, freshnessSeconds: 42, observedOutputSha256: "", observedAt: "2026-08-22T00:00:00.000Z" } } },
  latency: { label: "Latency breach", input: { agreementId: "public-lab-latency-v1", serviceName: "Public lab latency breach", providerReference: "simulated-provider", buyerReference: "public-lab", issuedAt: "2026-08-22T00:00:00.000Z", criteria: { maxLatencyMs: 700, minUptimeBps: 9950, maxFreshnessSeconds: 120, expectedOutputSha256: "" }, evidence: { measuredLatencyMs: 781, uptimeBps: 9975, freshnessSeconds: 66, observedOutputSha256: "", observedAt: "2026-08-22T00:00:00.000Z" } } },
  integrity: { label: "Integrity mismatch", input: { agreementId: "public-lab-integrity-v1", serviceName: "Public lab integrity mismatch", providerReference: "simulated-provider", buyerReference: "public-lab", issuedAt: "2026-08-22T00:00:00.000Z", criteria: { maxLatencyMs: 800, minUptimeBps: 9950, maxFreshnessSeconds: 120, expectedOutputSha256: "a".repeat(64) }, evidence: { measuredLatencyMs: 410, uptimeBps: 9990, freshnessSeconds: 14, observedOutputSha256: "b".repeat(64), observedAt: "2026-08-22T00:00:00.000Z" } } },
} as const;
type ScenarioKey = keyof typeof scenarios;
type Result = { outcome: string; payloadHash: string; engineVersion: string; checks: Array<{ id: string; status: string }> };

export function IntegrationLab() {
  const [selected, setSelected] = useState<ScenarioKey>("healthy"); const [result, setResult] = useState<Result | null>(null); const [status, setStatus] = useState("");
  async function run() {
    setStatus("Running against the live Receipt API beta…"); setResult(null);
    try { const response = await fetch("/api/v1/receipts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(scenarios[selected].input) }); const body = await response.json() as { ok?: boolean; receipt?: Result }; if (!response.ok || !body.ok || !body.receipt) throw new Error(); setResult(body.receipt); setStatus("Live API result received. Nothing was published or written on-chain."); }
    catch { setStatus("The live Receipt API did not return a valid result. Try again or inspect the health endpoint."); }
  }
  return <div className="lab-console"><div className="lab-head"><div><span>Reproducibility laboratory</span><strong>Choose a known-answer case</strong></div><i>LIVE API</i></div>
    <div className="lab-options" role="group" aria-label="Known-answer receipt scenario">{(Object.keys(scenarios) as ScenarioKey[]).map((key) => <button key={key} type="button" className={selected === key ? "is-selected" : ""} onClick={() => { setSelected(key); setResult(null); setStatus(""); }}><span>{key === "healthy" ? "01" : key === "latency" ? "02" : "03"}</span>{scenarios[key].label}</button>)}</div>
    <div className="lab-run"><div><strong>{scenarios[selected].label}</strong><p>Inspectable simulated inputs are sent to the operational Receipt API. The result remains in this browser session.</p></div><button type="button" onClick={() => void run()}>Run live test →</button></div>
    {status ? <p className="lab-status" role="status">{status}</p> : null}
    {result ? <div className="lab-result"><div><span>Outcome</span><strong>{result.outcome}</strong></div><div><span>Checks</span><strong>{result.checks.filter((item) => item.status === "pass").length} pass / {result.checks.filter((item) => item.status === "fail").length} fail</strong></div><div><span>Engine</span><strong>{result.engineVersion}</strong></div><p><span>Receipt digest</span><code>{result.payloadHash}</code></p></div> : null}
    <p className="lab-boundary">Simulation only. Caller-supplied inputs are not independently observed evidence. No funds, wallets, rewards or public records are involved.</p>
  </div>;
}
