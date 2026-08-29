"use client";

import { useCallback, useEffect, useState } from "react";

type Activity = {
  submissions: number;
  passed: number;
  failed: number;
  walletSigned: number;
  recent: Array<{
    payloadHash: string;
    outcome: "pass" | "fail";
    engineVersion: string;
    checksPassed: number;
    checksFailed: number;
    signatureStatus: "unsigned" | "valid";
    submittedAt: string;
  }>;
};

function shortHash(value: string) {
  return `${value.slice(0, 12)}…${value.slice(-10)}`;
}

export function PublicActivity() {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/public-receipts", { cache: "no-store" });
      const body = await response.json() as { ok?: boolean; activity?: Activity };
      if (!response.ok || !body.ok || !body.activity) throw new Error("Activity endpoint unavailable.");
      setActivity(body.activity);
      setError("");
    } catch {
      setError("Public receipt activity is temporarily unavailable.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (error) return <div className="activity-state" role="alert">{error}</div>;
  if (!activity) return <div className="activity-state" role="status">Loading verifiable receipt activity…</div>;

  return (
    <div className="activity-console">
      <div className="activity-stats">
        <article><span>Published receipts</span><strong>{activity.submissions}</strong><small>Hash-deduplicated submissions</small></article>
        <article><span>Passing outcomes</span><strong>{activity.passed}</strong><small>Based on supplied evidence</small></article>
        <article><span>Failing outcomes</span><strong>{activity.failed}</strong><small>Threshold breaches recorded</small></article>
        <article><span>Wallet signed</span><strong>{activity.walletSigned}</strong><small>Valid Solana message proof</small></article>
      </div>
      <div className="activity-ledger">
        <div className="activity-ledger-head"><h2>Recent anonymous receipt proofs</h2><button type="button" onClick={() => void load()}>Refresh</button></div>
        {activity.recent.length === 0 ? (
          <div className="activity-empty"><strong>No voluntary public submissions yet.</strong><p>The Proof Engine is operational. This ledger begins only when a real visitor explicitly publishes an anonymous receipt summary.</p></div>
        ) : (
          <div className="activity-table-wrap"><table className="data-table"><caption className="sr-only">Recent voluntarily published PactVerity receipt summaries</caption><thead><tr><th>Receipt hash</th><th>Outcome</th><th>Checks</th><th>Signature</th><th>Submitted</th></tr></thead><tbody>{activity.recent.map((item) => <tr key={item.payloadHash}><td><a className="text-link" href={`/receipts/${item.payloadHash}`} aria-label={`Open public receipt ${item.payloadHash}`}><code>{shortHash(item.payloadHash)}</code></a></td><td><span className={`activity-outcome activity-outcome-${item.outcome}`}>{item.outcome}</span></td><td>{item.checksPassed} pass / {item.checksFailed} fail</td><td>{item.signatureStatus === "valid" ? "Wallet signed" : "Unsigned"}</td><td>{new Date(item.submittedAt).toLocaleString()}</td></tr>)}</tbody></table></div>
        )}
      </div>
    </div>
  );
}
