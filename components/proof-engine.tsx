"use client";

import { useMemo, useState } from "react";
import { createClient } from "@solana/kit";
import { walletWithoutSigner } from "@solana/kit-plugin-wallet";
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useSignMessage,
  useWalletStatus,
  useWallets,
} from "@solana/kit-plugin-wallet/react";
import {
  ENGINE_VERSION,
  attachWalletSignature,
  createReceipt,
  receiptSigningMessage,
  sha256Hex,
  verifyReceipt,
  verifyReceiptJson,
  type AssuranceReceipt,
  type CheckResult,
  type ReceiptVerification,
} from "../lib/proof-engine";

type ProofForm = {
  agreementId: string;
  serviceName: string;
  providerReference: string;
  buyerReference: string;
  maxLatencyMs: string;
  minUptimePercent: string;
  maxFreshnessSeconds: string;
  measuredLatencyMs: string;
  measuredUptimePercent: string;
  freshnessSeconds: string;
  observedAt: string;
  expectedOutput: string;
  observedOutput: string;
};

const defaultForm: ProofForm = {
  agreementId: "api-job-001",
  serviceName: "Fresh pricing API response",
  providerReference: "provider.example",
  buyerReference: "buyer-agent-demo",
  maxLatencyMs: "900",
  minUptimePercent: "99.50",
  maxFreshnessSeconds: "120",
  measuredLatencyMs: "620",
  measuredUptimePercent: "99.82",
  freshnessSeconds: "44",
  observedAt: new Date().toISOString().slice(0, 16),
  expectedOutput: "status:ok;records:10000",
  observedOutput: "status:ok;records:10000",
};

const checkLabels: Record<CheckResult["key"], string> = {
  latency: "Latency threshold",
  uptime: "Uptime threshold",
  freshness: "Data freshness",
  output_hash: "Output commitment",
};

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The operation did not complete.";
}

function parseWholeNumber(value: string, label: string) {
  if (!/^(0|[1-9][0-9]*)$/.test(value.trim())) throw new Error(`${label} must be a whole number without signs or decimals.`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) throw new Error(`${label} is too large.`);
  return parsed;
}

function parsePercentToBps(value: string, label: string) {
  const match = /^(0|[1-9][0-9]{0,2})(?:\.([0-9]{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error(`${label} must be a percentage with no more than two decimal places.`);
  const bps = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (bps > 10_000) throw new Error(`${label} cannot exceed 100%.`);
  return bps;
}

function formatCheckValue(check: CheckResult, value: number | string | null) {
  if (value === null) return "Not supplied";
  if (check.key === "uptime" && typeof value === "number") return `${(value / 100).toFixed(2)}%`;
  if (check.key === "latency" && typeof value === "number") return `${value} ms`;
  if (check.key === "freshness" && typeof value === "number") return `${value} sec`;
  if (typeof value === "string") return `${value.slice(0, 12)}…${value.slice(-8)}`;
  return String(value);
}

function downloadJson(receipt: AssuranceReceipt) {
  const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pactverity-${receipt.agreement.agreementId}-${receipt.payloadHash.slice(0, 12)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function shorten(value: string) {
  return `${value.slice(0, 6)}…${value.slice(-6)}`;
}

export function ProofEngine() {
  const walletClient = useMemo(() => createClient().use(walletWithoutSigner({
    chain: "solana:mainnet",
    storage: null,
    autoConnect: false,
  })), []);
  const walletPhase = useWalletStatus(walletClient);
  const wallets = useWallets(walletClient);
  const connected = useConnectedWallet(walletClient);
  const connectAction = useConnect(walletClient);
  const disconnectAction = useDisconnect(walletClient);
  const signMessageAction = useSignMessage(walletClient);

  const [form, setForm] = useState<ProofForm>(defaultForm);
  const [receipt, setReceipt] = useState<AssuranceReceipt | null>(null);
  const [engineError, setEngineError] = useState("");
  const [engineBusy, setEngineBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [verifyText, setVerifyText] = useState("");
  const [verification, setVerification] = useState<ReceiptVerification | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [publishStatus, setPublishStatus] = useState("");

  const connectedAddress = connected ? String(connected.account.address) : null;

  function updateField(field: keyof ProofForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setEngineError("");
  }

  async function runEngine(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEngineBusy(true);
    setEngineError("");
    setCopyStatus("");
    try {
      const expectedOutputSha256 = form.expectedOutput.length > 0 ? await sha256Hex(form.expectedOutput) : "";
      const observedOutputSha256 = form.observedOutput.length > 0 ? await sha256Hex(form.observedOutput) : "";
      const nextReceipt = await createReceipt({
        agreementId: form.agreementId,
        serviceName: form.serviceName,
        providerReference: form.providerReference,
        buyerReference: form.buyerReference,
        criteria: {
          maxLatencyMs: parseWholeNumber(form.maxLatencyMs, "Maximum latency"),
          minUptimeBps: parsePercentToBps(form.minUptimePercent, "Minimum uptime"),
          maxFreshnessSeconds: parseWholeNumber(form.maxFreshnessSeconds, "Maximum freshness"),
          expectedOutputSha256,
        },
        evidence: {
          measuredLatencyMs: parseWholeNumber(form.measuredLatencyMs, "Measured latency"),
          uptimeBps: parsePercentToBps(form.measuredUptimePercent, "Measured uptime"),
          freshnessSeconds: parseWholeNumber(form.freshnessSeconds, "Measured freshness"),
          observedOutputSha256,
          observedAt: new Date(form.observedAt).toISOString(),
        },
      });
      setReceipt(nextReceipt);
      setPublishStatus("");
    } catch (error) {
      setReceipt(null);
      setEngineError(errorText(error));
    } finally {
      setEngineBusy(false);
    }
  }

  async function copyReceipt() {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(receipt, null, 2));
      setCopyStatus("Receipt JSON copied.");
    } catch {
      setCopyStatus("Copy was unavailable; use Download receipt instead.");
    }
  }

  async function signReceipt() {
    if (!receipt || !connectedAddress) return;
    setEngineBusy(true);
    setEngineError("");
    try {
      const preflight = await verifyReceipt(receipt);
      if (!preflight.valid || preflight.signatureStatus !== "unsigned") {
        throw new Error("Recreate the receipt before requesting a wallet signature.");
      }
      const signature = await signMessageAction.dispatchAsync(
        new TextEncoder().encode(receiptSigningMessage(receipt.payloadHash)),
      );
      const signed = await attachWalletSignature(receipt, connectedAddress, signature);
      const checked = await verifyReceipt(signed);
      if (!checked.valid || checked.signatureStatus !== "valid") throw new Error("The returned wallet signature could not be verified.");
      setReceipt(signed);
      setPublishStatus("");
      setCopyStatus("Solana wallet signature verified and added to the receipt.");
    } catch (error) {
      setEngineError(errorText(error));
    } finally {
      setEngineBusy(false);
    }
  }

  async function publishReceiptSummary() {
    if (!receipt) return;
    setPublishBusy(true);
    setPublishStatus("");
    try {
      const response = await fetch("/api/v1/public-receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(receipt),
      });
      const body = await response.json() as { ok?: boolean; publication?: { stored?: boolean }; error?: string };
      if (!response.ok || !body.ok) throw new Error(body.error ?? "Publication failed.");
      setPublishStatus(body.publication?.stored === false ? "This receipt is already in the public ledger." : "Anonymous receipt summary published to the public ledger.");
    } catch (error) {
      setPublishStatus(errorText(error));
    } finally {
      setPublishBusy(false);
    }
  }

  async function verifyImported() {
    setVerifyBusy(true);
    try {
      setVerification(await verifyReceiptJson(verifyText));
    } finally {
      setVerifyBusy(false);
    }
  }

  async function loadReceiptFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 100_000) {
      setVerification({ valid: false, errors: ["Receipt file exceeds the 100 KB limit."], receipt: null, signatureStatus: "unsigned" });
      return;
    }
    const text = await file.text();
    setVerifyText(text);
    setVerification(null);
  }

  return (
    <div className="proof-engine-app">
      <div className="proof-engine-bar">
        <div><span className="proof-live-dot" aria-hidden="true" /><strong>Engine operational</strong></div>
        <span>v{ENGINE_VERSION}</span>
        <span>Browser processed</span>
        <span>No funds moved</span>
      </div>

      <div className="proof-engine-grid">
        <form className="proof-form" onSubmit={runEngine}>
          <div className="proof-panel-head">
            <span>01 / Create</span>
            <h2>Define the rule. Test the evidence.</h2>
            <p>All verdict inputs are explicit. Percentages are converted to whole-number basis points before evaluation.</p>
          </div>

          <fieldset>
            <legend>Agreement identity</legend>
            <div className="proof-field-grid">
              <label><span>Agreement ID</span><input value={form.agreementId} onChange={(event) => updateField("agreementId", event.target.value)} maxLength={64} required /></label>
              <label><span>Service name</span><input value={form.serviceName} onChange={(event) => updateField("serviceName", event.target.value)} maxLength={120} required /></label>
              <label><span>Provider reference</span><input value={form.providerReference} onChange={(event) => updateField("providerReference", event.target.value)} maxLength={120} required /></label>
              <label><span>Buyer reference <small>optional</small></span><input value={form.buyerReference} onChange={(event) => updateField("buyerReference", event.target.value)} maxLength={120} /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Agreed thresholds</legend>
            <div className="proof-field-grid proof-field-grid-3">
              <label><span>Maximum latency <small>ms</small></span><input inputMode="numeric" value={form.maxLatencyMs} onChange={(event) => updateField("maxLatencyMs", event.target.value)} required /></label>
              <label><span>Minimum uptime <small>%</small></span><input inputMode="decimal" value={form.minUptimePercent} onChange={(event) => updateField("minUptimePercent", event.target.value)} required /></label>
              <label><span>Maximum data age <small>seconds</small></span><input inputMode="numeric" value={form.maxFreshnessSeconds} onChange={(event) => updateField("maxFreshnessSeconds", event.target.value)} required /></label>
            </div>
            <label className="proof-text-field"><span>Expected output text <small>optional · only its SHA-256 digest enters the receipt</small></span><textarea value={form.expectedOutput} onChange={(event) => updateField("expectedOutput", event.target.value)} rows={3} maxLength={20_000} /></label>
          </fieldset>

          <fieldset>
            <legend>Supplied evidence</legend>
            <div className="proof-field-grid proof-field-grid-3">
              <label><span>Measured latency <small>ms</small></span><input inputMode="numeric" value={form.measuredLatencyMs} onChange={(event) => updateField("measuredLatencyMs", event.target.value)} required /></label>
              <label><span>Measured uptime <small>%</small></span><input inputMode="decimal" value={form.measuredUptimePercent} onChange={(event) => updateField("measuredUptimePercent", event.target.value)} required /></label>
              <label><span>Measured data age <small>seconds</small></span><input inputMode="numeric" value={form.freshnessSeconds} onChange={(event) => updateField("freshnessSeconds", event.target.value)} required /></label>
            </div>
            <label className="proof-text-field"><span>Observed output text <small>hashed locally · not written into the receipt</small></span><textarea value={form.observedOutput} onChange={(event) => updateField("observedOutput", event.target.value)} rows={3} maxLength={20_000} /></label>
            <label className="proof-time-field"><span>Evidence timestamp <small>user supplied</small></span><input type="datetime-local" value={form.observedAt} onChange={(event) => updateField("observedAt", event.target.value)} required /></label>
          </fieldset>

          {engineError ? <p className="proof-error" role="alert">{engineError}</p> : null}
          <button className="button button-primary proof-run" type="submit" disabled={engineBusy}>
            {engineBusy ? "Evaluating…" : "Run deterministic verification"}<span aria-hidden="true">→</span>
          </button>
        </form>

        <aside className="proof-result" aria-live="polite">
          <div className="proof-panel-head proof-panel-head-dark">
            <span>02 / Receipt</span>
            <h2>Machine-checkable outcome.</h2>
            <p>The receipt can be downloaded and recomputed elsewhere using the same published rules.</p>
          </div>
          {!receipt ? (
            <div className="proof-empty">
              <span aria-hidden="true">⌁</span>
              <h3>No receipt yet</h3>
              <p>Run the evidence through the engine to see every individual check and the overall outcome.</p>
            </div>
          ) : (
            <div className="proof-receipt">
              <div className={`proof-outcome proof-outcome-${receipt.outcome}`}>
                <span>Overall outcome</span>
                <strong>{receipt.outcome === "pass" ? "PASS" : "FAIL"}</strong>
              </div>
              <div className="proof-checks">
                {receipt.checks.map((check) => (
                  <div key={check.key} className={`proof-check proof-check-${check.status}`}>
                    <span>{check.status === "pass" ? "✓" : check.status === "fail" ? "×" : "—"}</span>
                    <div><strong>{checkLabels[check.key]}</strong><small>{formatCheckValue(check, check.actual)} / rule {formatCheckValue(check, check.expected)}</small></div>
                  </div>
                ))}
              </div>
              <div className="proof-hash">
                <span>SHA-256 payload digest</span>
                <code>{receipt.payloadHash}</code>
              </div>
              <div className="proof-receipt-actions">
                <button className="button button-lime" type="button" onClick={() => downloadJson(receipt)}>Download receipt</button>
                <button className="button button-dark" type="button" onClick={() => void copyReceipt()}>Copy JSON</button>
              </div>
              {copyStatus ? <p className="proof-copy-status" role="status">{copyStatus}</p> : null}
              <div className="proof-publish-box">
                <strong>Optional public usage proof</strong>
                <p>Publish only the receipt hash, outcome, engine version, check counts, signature status and timestamps. Agreement, evidence and wallet details are omitted.</p>
                <button className="button button-secondary" type="button" onClick={() => void publishReceiptSummary()} disabled={publishBusy}>{publishBusy ? "Publishing…" : "Publish anonymous summary"}</button>
                {publishStatus ? <p className="proof-copy-status" role="status">{publishStatus}</p> : null}
              </div>
              <div className="proof-wallet-box">
                <div><span>Optional wallet proof</span><strong>{receipt.walletSignature ? "Signature verified" : "Unsigned receipt"}</strong></div>
                {receipt.walletSignature ? (
                  <p>Signed by <code>{receipt.walletSignature.address}</code>. This proves that wallet signed this digest—not that the supplied evidence is true.</p>
                ) : connectedAddress ? (
                  <>
                    <p>Connected: <code>{shorten(connectedAddress)}</code>. Signing is off-chain, costs no SOL and submits no transaction.</p>
                    <button className="button button-secondary" type="button" onClick={() => void signReceipt()} disabled={engineBusy || signMessageAction.isRunning}>Sign receipt digest</button>
                    <button className="proof-disconnect" type="button" onClick={() => disconnectAction.dispatch()}>Disconnect wallet</button>
                  </>
                ) : (
                  <div className="proof-wallet-options">
                    {walletPhase === "pending" ? <p>Detecting compatible wallets…</p> : wallets.length > 0 ? wallets.map((wallet) => (
                      <button className="button button-secondary" type="button" key={wallet.name} onClick={() => connectAction.dispatch(wallet)} disabled={connectAction.isRunning}>
                        Connect {wallet.name}
                      </button>
                    )) : <p>No compatible Solana wallet was detected. The receipt remains fully usable without a signature.</p>}
                  </div>
                )}
                {connectAction.error ? <p className="proof-error">{errorText(connectAction.error)}</p> : null}
              </div>
            </div>
          )}
        </aside>
      </div>

      <section className="proof-verifier" aria-labelledby="receipt-verifier-title">
        <div className="proof-verifier-copy">
          <span>03 / Re-check</span>
          <h2 id="receipt-verifier-title">Verify a receipt independently.</h2>
          <p>Paste or import a PactVerity receipt. The engine re-runs its checks, recomputes the domain-separated digest and verifies the optional Ed25519 wallet signature.</p>
          <div className="proof-verifier-actions">
            {receipt ? <button type="button" className="text-link" onClick={() => { setVerifyText(JSON.stringify(receipt, null, 2)); setVerification(null); }}>Load the receipt above <span aria-hidden="true">→</span></button> : null}
            <label className="proof-file-label">Import JSON<input type="file" accept="application/json,.json" onChange={(event) => void loadReceiptFile(event)} /></label>
          </div>
        </div>
        <div className="proof-verifier-input">
          <label htmlFor="receipt-json">Receipt JSON</label>
          <textarea id="receipt-json" value={verifyText} onChange={(event) => { setVerifyText(event.target.value.slice(0, 100_000)); setVerification(null); }} maxLength={100_000} rows={12} placeholder="Paste a PactVerity receipt here…" spellCheck={false} />
          <button className="button button-primary" type="button" onClick={() => void verifyImported()} disabled={verifyBusy || verifyText.trim().length === 0}>{verifyBusy ? "Rechecking…" : "Verify receipt"}</button>
        </div>
        <div className="proof-verifier-result" aria-live="polite">
          {!verification ? <p>Verification result will appear here.</p> : verification.valid ? (
            <div className="proof-verified"><span>✓</span><div><strong>Receipt is self-consistent</strong><p>Checks and digest recomputed successfully. {verification.signatureStatus === "valid" ? "The Solana wallet signature is also valid." : "No wallet-authenticity proof is present."}</p></div></div>
          ) : (
            <div className="proof-invalid"><span>×</span><div><strong>Receipt is not valid</strong><ul>{verification.errors.map((error) => <li key={error}>{error}</li>)}</ul></div></div>
          )}
        </div>
      </section>
    </div>
  );
}
