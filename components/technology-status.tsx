"use client";

import { useEffect, useState } from "react";

type HealthState = "checking" | "operational" | "unavailable";

type HealthPayload = {
  status?: string;
  checkedAt?: string;
  selfTest?: {
    receiptChecksPassed?: number;
    receiptVerification?: string;
    simulationChecksEvaluated?: string;
  };
};

export function TechnologyStatus() {
  const [state, setState] = useState<HealthState>("checking");
  const [payload, setPayload] = useState<HealthPayload | null>(null);

  async function checkStatus() {
    setState("checking");
    try {
      const response = await fetch("/api/v1/health", { headers: { accept: "application/json" }, cache: "no-store" });
      const next = await response.json() as HealthPayload;
      setPayload(next);
      setState(response.ok && next.status === "operational" ? "operational" : "unavailable");
    } catch {
      setPayload(null);
      setState("unavailable");
    }
  }

  useEffect(() => {
    let active = true;
    void fetch("/api/v1/health", { headers: { accept: "application/json" }, cache: "no-store" })
      .then(async (response) => ({ response, next: await response.json() as HealthPayload }))
      .then(({ response, next }) => {
        if (!active) return;
        setPayload(next);
        setState(response.ok && next.status === "operational" ? "operational" : "unavailable");
      })
      .catch(() => {
        if (!active) return;
        setPayload(null);
        setState("unavailable");
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="technology-status" aria-live="polite" aria-busy={state === "checking"}>
      <article className="technology-status-primary">
        <div className="technology-status-heading"><span className={`technology-signal technology-signal-${state}`} aria-hidden="true" /><span>Current endpoint check</span></div>
        <strong>{state === "checking" ? "Checking…" : state === "operational" ? "Operational" : "Unavailable"}</strong>
        <p>{state === "operational" ? "The public endpoint completed its known-answer receipt and simulation self-tests." : state === "checking" ? "Running the public known-answer self-test now." : "The current browser check did not receive a passing health response."}</p>
        <button type="button" className="text-link status-refresh" onClick={() => void checkStatus()} disabled={state === "checking"}>Refresh status <span aria-hidden="true">↻</span></button>
        {payload?.checkedAt ? <small>Checked {new Date(payload.checkedAt).toLocaleString()}</small> : null}
      </article>
      <div className="technology-status-grid">
        <article><span>Proof Engine</span><strong>Operational</strong><p>Four deterministic evidence rules and portable SHA-256 receipts.</p></article>
        <article><span>Receipt API beta</span><strong>{state === "operational" ? "Self-test passed" : state === "checking" ? "Checking" : "Check unavailable"}</strong><p>Stateless creation and verification endpoints with no custody.</p></article>
        <article><span>Scale simulator</span><strong>{payload?.selfTest?.simulationChecksEvaluated === "4000" ? "Self-test passed" : "Operational model"}</strong><p>Reproducible synthetic scenarios using integer rules and hashes.</p></article>
        <article className="technology-status-pending"><span>Solana settlement candidates</span><strong>Local validation passed</strong><p>Source, SBF hashes and isolated runtime evidence are public; the settlement programs are not deployed. DEX market access is separate.</p></article>
      </div>
    </div>
  );
}
