"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Leaderboard = {
  submissions: number;
  awaitingReview: number;
  verified: number;
  entries: Array<{ id: string; displayName: string; projectName: string; publicUrl: string; evidenceUrl: string; track: string; environment: string; receiptHash: string; resultSummary: string; verifiedAt: string | null }>;
};

export function ReceiptChallenge() {
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/v1/receipt-challenge", { cache: "no-store" });
    const body = await response.json() as { ok?: boolean; leaderboard?: Leaderboard };
    if (response.ok && body.ok && body.leaderboard) setLeaderboard(body.leaderboard);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setWorking(true);
    setMessage("Submitting evidence for review…");
    try {
      const response = await fetch("/api/v1/receipt-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: values.get("displayName"), email: values.get("email"), projectName: values.get("projectName"),
          publicUrl: values.get("publicUrl"), evidenceUrl: values.get("evidenceUrl"), track: values.get("track"),
          environment: values.get("environment"), reproductionCommand: values.get("reproductionCommand"),
          receiptHash: values.get("receiptHash"), resultSummary: values.get("resultSummary"),
          website: values.get("website"), consent: values.get("consent") === "on",
        }),
      });
      const body = await response.json() as { ok?: boolean; error?: string; submission?: { reference?: string } };
      if (!response.ok || !body.ok) throw new Error(body.error ?? "Submission could not be saved.");
      form.reset();
      setMessage(`Evidence received. Review reference: ${body.submission?.reference ?? "recorded"}. It will not appear publicly until reproduced.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Submission could not be saved.");
    } finally {
      setWorking(false);
    }
  }

  return <div className="challenge-layout">
    <div className="challenge-leaderboard">
      <div className="activity-stats">
        <article><span>Submitted</span><strong>{leaderboard?.submissions ?? "—"}</strong><small>Evidence packages received</small></article>
        <article><span>Awaiting review</span><strong>{leaderboard?.awaitingReview ?? "—"}</strong><small>Not yet public proof</small></article>
        <article><span>Verified</span><strong>{leaderboard?.verified ?? "—"}</strong><small>Independently reproduced entries</small></article>
      </div>
      <div className="activity-ledger">
        <div className="activity-ledger-head"><h2>Verified public leaderboard</h2><button type="button" onClick={() => void load()}>Refresh</button></div>
        {!leaderboard || leaderboard.entries.length === 0 ? <div className="activity-empty"><strong>No verified external run is published yet.</strong><p>The leaderboard starts at zero and changes only after the submitted command, environment, evidence and receipt digest are reproduced.</p></div> : <div className="activity-table-wrap"><table className="data-table responsive-data-table"><caption className="sr-only">Verified PactVerity Receipt Challenge results</caption><thead><tr><th>Builder</th><th>Track</th><th>Evidence</th><th>Receipt</th></tr></thead><tbody>{leaderboard.entries.map((entry) => <tr key={entry.id}><th scope="row" data-label="Builder"><a className="text-link" href={entry.publicUrl} target="_blank" rel="noopener noreferrer">{entry.displayName} · {entry.projectName}</a></th><td data-label="Track">{entry.track}<br /><small>{entry.environment}</small></td><td data-label="Evidence"><a className="text-link" href={entry.evidenceUrl} target="_blank" rel="noopener noreferrer">Open reproduction</a><br /><small>{entry.resultSummary}</small></td><td data-label="Receipt"><code>{entry.receiptHash.slice(0, 12)}…{entry.receiptHash.slice(-10)}</code></td></tr>)}</tbody></table></div>}
      </div>
    </div>
    <form className="growth-form challenge-form" onSubmit={submit}>
      <p className="section-index">Submit a reproducible run</p>
      <h2>Evidence first. No token reward.</h2>
      <p>Submit only public, non-sensitive material. A submission is queued for review and is not a verified result until PactVerity reproduces it.</p>
      <div className="growth-form-grid">
        <label>Public display name<input name="displayName" maxLength={120} required /></label>
        <label>Contact email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Project name<input name="projectName" maxLength={160} required /></label>
        <label>Public project URL<input name="publicUrl" type="url" placeholder="https://" maxLength={500} required /></label>
        <label>Public evidence URL<input name="evidenceUrl" type="url" placeholder="https://" maxLength={500} required /></label>
        <label>Track<select name="track" defaultValue="" required><option value="" disabled>Select one</option><option value="known-answer">Known-answer reproduction</option><option value="failure-path">Failure-path challenge</option><option value="integration">Independent integration run</option></select></label>
      </div>
      <label>Environment<textarea name="environment" minLength={20} maxLength={500} rows={3} placeholder="Runtime, version, operating system and relevant dependencies." required /></label>
      <label>Exact reproduction command<textarea name="reproductionCommand" minLength={10} maxLength={2000} rows={4} placeholder="A command another reviewer can run. Remove keys, secrets and private paths." required /></label>
      <label>Receipt SHA-256<input name="receiptHash" pattern="[A-Fa-f0-9]{64}" minLength={64} maxLength={64} required /></label>
      <label>Result summary<textarea name="resultSummary" minLength={40} maxLength={2000} rows={4} placeholder="Expected result, observed result, limitations and any discrepancy." required /></label>
      <label className="growth-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="growth-consent"><input name="consent" type="checkbox" required /><span>I consent to review and public display of the submitted non-sensitive evidence if it is reproduced. I have included no credentials, customer data or wallet secrets.</span></label>
      <button className="button button-primary" type="submit" disabled={working}>{working ? "Submitting…" : "Submit evidence"}</button>
      <p className="growth-form-status" role="status" aria-live="polite">{message}</p>
    </form>
  </div>;
}
