"use client";

import { useCallback, useEffect, useState } from "react";

type AdoptionSnapshot = {
  distinctProposals: number;
  applications: number;
  publicReceipts: number;
  challengeSubmissions: number;
  awaitingReview: number;
  verifiedChallengeEntries: number;
};

export function DeveloperAdoptionDashboard() {
  const [snapshot, setSnapshot] = useState<AdoptionSnapshot | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [programmeResponse, receiptsResponse, challengeResponse] = await Promise.all([
        fetch("/api/v1/programme-status", { cache: "no-store" }),
        fetch("/api/v1/public-receipts", { cache: "no-store" }),
        fetch("/api/v1/receipt-challenge", { cache: "no-store" }),
      ]);
      if (!programmeResponse.ok || !receiptsResponse.ok || !challengeResponse.ok) throw new Error("Adoption evidence is unavailable.");
      const programme = await programmeResponse.json() as { programme: { developerApplications: { records: number; distinctProposals: number }; publicReceipts: number } };
      const receipts = await receiptsResponse.json() as { activity: { submissions: number } };
      const challenge = await challengeResponse.json() as { leaderboard: { submissions: number; awaitingReview: number; verified: number } };
      setSnapshot({
        distinctProposals: programme.programme.developerApplications.distinctProposals,
        applications: programme.programme.developerApplications.records,
        publicReceipts: Math.max(programme.programme.publicReceipts, receipts.activity.submissions),
        challengeSubmissions: challenge.leaderboard.submissions,
        awaitingReview: challenge.leaderboard.awaitingReview,
        verifiedChallengeEntries: challenge.leaderboard.verified,
      });
      setError("");
    } catch {
      setError("The live adoption register is temporarily unavailable. No current count should be assumed.");
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 60_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [load]);

  if (error) return <div className="activity-state" role="alert">{error}</div>;
  if (!snapshot) return <div className="activity-state" role="status">Loading the public adoption baseline…</div>;

  return <div className="adoption-dashboard" aria-live="polite">
    <div className="activity-stats">
      <article><span>Distinct proposals</span><strong>{snapshot.distinctProposals}</strong><small>{snapshot.applications} application records; neither count is an integration</small></article>
      <article><span>Published receipts</span><strong>{snapshot.publicReceipts}</strong><small>Hash-deduplicated voluntary submissions</small></article>
      <article><span>Challenge submissions</span><strong>{snapshot.challengeSubmissions}</strong><small>{snapshot.awaitingReview} awaiting reproduction</small></article>
      <article><span>Verified external runs</span><strong>{snapshot.verifiedChallengeEntries}</strong><small>Published only after independent reproduction</small></article>
    </div>
    <div className="trust-footer"><span>Counts refresh from the public D1-backed programme registers</span><button type="button" onClick={() => void load()}>Refresh evidence</button></div>
  </div>;
}
