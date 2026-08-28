"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  DEFAULT_SIMULATION_INPUT,
  runProtocolSimulation,
  type SimulationResult,
} from "../lib/protocol-simulator";

type SimulationForm = {
  agreementCount: string;
  averageNotionalUsd: string;
  seed: string;
};

const defaultForm: SimulationForm = {
  agreementCount: String(DEFAULT_SIMULATION_INPUT.agreementCount),
  averageNotionalUsd: (DEFAULT_SIMULATION_INPUT.averageNotionalUsdCents / 100).toFixed(2),
  seed: DEFAULT_SIMULATION_INPUT.seed,
};

function parseWholeNumber(value: string, label: string, maximum: number) {
  if (!/^(0|[1-9][0-9]*)$/.test(value.trim())) throw new Error(`${label} must be a whole number.`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) throw new Error(`${label} must be between 1 and ${maximum.toLocaleString()}.`);
  return parsed;
}

function parseUsdToCents(value: string) {
  const match = /^(0|[1-9][0-9]{0,6})(?:\.([0-9]{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error("Average synthetic notional must be a dollar amount up to $1,000,000 with at most two decimals.");
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (cents < 100) throw new Error("Average synthetic notional must be at least $1.00.");
  return cents;
}

function formatUsd(cents: string) {
  const value = BigInt(cents);
  const dollars = value / 100n;
  const fraction = (value % 100n).toString().padStart(2, "0");
  return `$${dollars.toLocaleString("en-US")}.${fraction}`;
}

function formatCompactUsd(cents: string) {
  const dollars = Number(BigInt(cents)) / 100;
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(dollars % 1_000_000 === 0 ? 0 : 1)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(1)}K`;
  return `$${dollars.toLocaleString("en-US")}`;
}

function downloadSimulation(result: SimulationResult) {
  const blob = new Blob([JSON.stringify({
    schema: "pactverity.synthetic-scenario.v1",
    disclosure: "Synthetic model output. No assets moved; this is not TVL, revenue, customer activity, adoption or transaction history.",
    result,
  }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pactverity-synthetic-${result.scenarioHash.slice(0, 12)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ProtocolSimulator() {
  const [form, setForm] = useState<SimulationForm>(defaultForm);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [runtime, setRuntime] = useState<number | null>(null);

  async function run(values: SimulationForm) {
    setBusy(true);
    setError("");
    setProgress(0);
    setRuntime(null);
    try {
      const input = {
        agreementCount: parseWholeNumber(values.agreementCount, "Agreement count", 500_000),
        averageNotionalUsdCents: parseUsdToCents(values.averageNotionalUsd),
        seed: values.seed.trim(),
      };
      const started = performance.now();
      const next = await runProtocolSimulation(input, ({ completed, total }) => setProgress(Math.floor(completed * 100 / total)));
      setRuntime(performance.now() - started);
      setResult(next);
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "The simulation did not complete.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const timer = globalThis.setTimeout(() => void run(defaultForm), 0);
    return () => globalThis.clearTimeout(timer);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(form);
  }

  return (
    <div className="protocol-simulator">
      <form className="simulator-controls" onSubmit={submit}>
        <div className="simulator-controls-copy"><span>Deterministic inputs</span><h3>Run the scale model.</h3><p>Every run uses the same disclosed generator, fixed evidence thresholds and integer arithmetic. Change an input to create a new reproducible scenario.</p></div>
        <label><span>Synthetic agreements</span><input inputMode="numeric" value={form.agreementCount} onChange={(event) => setForm((current) => ({ ...current, agreementCount: event.target.value }))} /></label>
        <label><span>Assumed value per agreement <small>USD</small></span><input inputMode="decimal" value={form.averageNotionalUsd} onChange={(event) => setForm((current) => ({ ...current, averageNotionalUsd: event.target.value }))} /></label>
        <label><span>Deterministic seed</span><input value={form.seed} maxLength={64} onChange={(event) => setForm((current) => ({ ...current, seed: event.target.value }))} /></label>
        {error ? <p className="proof-error" role="alert">{error}</p> : null}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? `Running ${progress}%…` : "Run stress test"}<span aria-hidden="true">→</span></button>
        <p className="simulator-limit">Maximum 500,000 synthetic agreements. No wallet, SOL or blockchain transaction is used.</p>
      </form>
      <section className="simulator-results" aria-live="polite" aria-busy={busy}>
        {!result ? <div className="simulator-loading"><span aria-hidden="true">⌁</span><strong>{busy ? `Evaluating ${progress}%` : "No result"}</strong><p>The deterministic result will appear here.</p></div> : <>
          <div className="simulator-truth-pair">
            <article><span>Simulated nominal protected volume</span><strong>{formatCompactUsd(result.simulatedNominalUsdCents)}</strong><small>Synthetic scenario—not historical activity</small></article>
            <article><span>Receipt integrity</span><strong>SHA-256</strong><small>Recomputable under the published engine version</small></article>
          </div>
          <div className="simulator-stat-grid">
            <article><span>Checks executed</span><strong>{BigInt(result.checksEvaluated).toLocaleString("en-US")}</strong></article>
            <article><span>Agreements passed</span><strong>{BigInt(result.passedAgreements).toLocaleString("en-US")}</strong></article>
            <article><span>Agreements failed</span><strong>{BigInt(result.failedAgreements).toLocaleString("en-US")}</strong></article>
            <article><span>Device runtime</span><strong>{runtime === null ? "—" : `${runtime.toFixed(0)} ms`}</strong></article>
          </div>
          <dl className="simulator-breakdown">
            <div><dt>Passing simulated notional</dt><dd>{formatUsd(result.simulatedPassingNominalUsdCents)}</dd></div>
            <div><dt>Failing simulated notional</dt><dd>{formatUsd(result.simulatedFailingNominalUsdCents)}</dd></div>
            <div><dt>Latency failures</dt><dd>{BigInt(result.latencyFailures).toLocaleString("en-US")}</dd></div>
            <div><dt>Uptime failures</dt><dd>{BigInt(result.uptimeFailures).toLocaleString("en-US")}</dd></div>
            <div><dt>Freshness failures</dt><dd>{BigInt(result.freshnessFailures).toLocaleString("en-US")}</dd></div>
            <div><dt>Output-integrity failures</dt><dd>{BigInt(result.outputFailures).toLocaleString("en-US")}</dd></div>
          </dl>
          <div className="simulator-digest"><span>Scenario digest</span><code>{result.scenarioHash}</code><small>Seed {result.input.seed} · simulator v{result.simulatorVersion}</small></div>
          <button className="button button-secondary" type="button" onClick={() => downloadSimulation(result)}>Download synthetic result</button>
          <p className="simulator-disclosure"><strong>Simulation only.</strong> No SOL, USDC, PVTY or other asset is transferred. The figure above is agreement count × assumed value. It is not TVL, revenue, customer volume, adoption, transaction history or evidence of funds secured.</p>
        </>}
      </section>
    </div>
  );
}
