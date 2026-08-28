"use client";

import { useEffect, useMemo, useState } from "react";

type Round = {
  id: string;
  label: string;
  brief: string;
  expected: "valid" | "tampered" | "failed";
  receipt: { field: string; value: string; signal: string }[];
  explanation: string;
};

const rounds: Round[] = [
  {
    id: "hash-mismatch", label: "Receipt 01", brief: "A measurement was changed after the receipt was issued.", expected: "tampered",
    receipt: [
      { field: "Latency rule", value: "≤ 800 ms", signal: "rule" },
      { field: "Observed latency", value: "640 ms", signal: "evidence" },
      { field: "Stored payload hash", value: "9be7…42af", signal: "commitment" },
      { field: "Recomputed hash", value: "1c04…d81e", signal: "mismatch" },
    ],
    explanation: "The stored and recomputed hashes differ, so the payload is no longer the one originally committed to.",
  },
  {
    id: "healthy", label: "Receipt 02", brief: "The observations meet every published condition.", expected: "valid",
    receipt: [
      { field: "Latency rule", value: "≤ 1,000 ms", signal: "rule" },
      { field: "Observed latency", value: "472 ms", signal: "evidence" },
      { field: "Uptime rule", value: "≥ 99.0%", signal: "rule" },
      { field: "Observed uptime", value: "99.8%", signal: "evidence" },
      { field: "Payload hash", value: "match", signal: "commitment" },
    ],
    explanation: "Every deterministic condition passes and the recomputed commitment matches the stored receipt.",
  },
  {
    id: "sla-breach", label: "Receipt 03", brief: "The receipt is intact, but one service condition was missed.", expected: "failed",
    receipt: [
      { field: "Latency rule", value: "≤ 750 ms", signal: "rule" },
      { field: "Observed latency", value: "1,284 ms", signal: "breach" },
      { field: "Output commitment", value: "match", signal: "evidence" },
      { field: "Payload hash", value: "match", signal: "commitment" },
    ],
    explanation: "The receipt is internally consistent, but latency exceeds the stated maximum. That makes the service outcome failed—not tampered.",
  },
  {
    id: "output-mismatch", label: "Receipt 04", brief: "The response arrived quickly, but returned the wrong committed output.", expected: "failed",
    receipt: [
      { field: "Latency rule", value: "≤ 900 ms", signal: "rule" },
      { field: "Observed latency", value: "381 ms", signal: "evidence" },
      { field: "Expected output", value: "sha256: 71aa…", signal: "rule" },
      { field: "Observed output", value: "sha256: e903…", signal: "breach" },
      { field: "Payload hash", value: "match", signal: "commitment" },
    ],
    explanation: "Fast delivery is not enough: the observed output does not match the agreed commitment.",
  },
  {
    id: "clean-old", label: "Receipt 05", brief: "Everything matches, including the maximum evidence age.", expected: "valid",
    receipt: [
      { field: "Maximum evidence age", value: "≤ 15 min", signal: "rule" },
      { field: "Evidence age", value: "8 min", signal: "evidence" },
      { field: "All checks", value: "4 / 4 passed", signal: "evidence" },
      { field: "Payload hash", value: "match", signal: "commitment" },
    ],
    explanation: "The evidence remains within the stated age limit, all checks pass and the commitment matches.",
  },
];

type Choice = Round["expected"];

export function ReceiptRescueGame() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(0);
  const [shareStatus, setShareStatus] = useState("");
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const round = rounds[index];

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem("pactverity-receipt-rescue-best") || 0);
      if (Number.isFinite(stored)) setBest(stored);
    } catch {
      // The game remains fully playable when a mobile browser blocks storage.
    }
    const challenge = new URLSearchParams(window.location.search).get("challenge");
    const challengeIndex = rounds.findIndex((item) => item.id === challenge);
    if (challengeIndex >= 0) setIndex(challengeIndex);
  }, []);

  const progress = useMemo(() => `${Math.min(index + 1, rounds.length)} / ${rounds.length}`, [index]);

  function answer(value: Choice) {
    if (choice) return;
    setChoice(value);
    if (value === round.expected) {
      const speedBonus = Math.max(0, 300 - Math.floor((Date.now() - startedAt) / 100));
      setScore((current) => current + 700 + speedBonus + streak * 75);
      setStreak((current) => current + 1);
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (index === rounds.length - 1) {
      const finalScore = score;
      setFinished(true);
      if (finalScore > best) {
        setBest(finalScore);
        try {
          window.localStorage.setItem("pactverity-receipt-rescue-best", String(finalScore));
        } catch {
          // Private browsing may deny storage; the in-session score still works.
        }
      }
      return;
    }
    setIndex((current) => current + 1);
    setChoice(null);
    setStartedAt(Date.now());
    const nextRound = rounds[index + 1];
    window.history.replaceState(null, "", `/receipt-rescue?challenge=${encodeURIComponent(nextRound.id)}`);
  }

  function restart() {
    setIndex(0); setScore(0); setStreak(0); setChoice(null); setFinished(false); setShareStatus(""); setStartedAt(Date.now());
    window.history.replaceState(null, "", "/receipt-rescue?challenge=hash-mismatch");
  }

  async function shareResult() {
    const url = `${window.location.origin}/receipt-rescue?result=${score}`;
    const text = `I scored ${score.toLocaleString()} points in PactVerity Receipt Rescue—five simulated AI-service receipts, no wallet or token rewards.`;
    try {
      if (navigator.share) await navigator.share({ title: "PactVerity Receipt Rescue", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); setShareStatus("Result link copied."); }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setShareStatus("Sharing is unavailable in this browser.");
    }
  }

  async function copyChallenge() {
    const url = `${window.location.origin}/receipt-rescue?challenge=${encodeURIComponent(round.id)}`;
    try { await navigator.clipboard.writeText(url); setShareStatus("Challenge link copied."); }
    catch { setShareStatus("Copy is unavailable in this browser."); }
  }

  if (finished) {
    return (
      <section className="rescue-console rescue-finish" aria-live="polite">
        <p className="rescue-kicker">Mission complete</p>
        <h2>{score.toLocaleString()} points</h2>
        <p>You inspected all five receipts. Your personal best on this device is <strong>{Math.max(best, score).toLocaleString()}</strong>.</p>
        <div className="rescue-actions">
          <button className="button button-primary" onClick={restart}>Play again <span aria-hidden="true">↻</span></button>
          <button className="button button-secondary" onClick={shareResult}>Share result <span aria-hidden="true">↗</span></button>
          <a className="button button-secondary" href="/proof-engine">Try the real Proof Engine <span aria-hidden="true">→</span></a>
        </div>
        {shareStatus ? <p className="rescue-share-status" role="status">{shareStatus}</p> : null}
        <small>Points are for this educational game only. No tokens, money, wallet access or prizes are awarded.</small>
      </section>
    );
  }

  return (
    <section className="rescue-console" aria-labelledby="rescue-round-title">
      <header className="rescue-head">
        <div><p className="rescue-kicker">Receipt Rescue // Training simulation</p><h2 id="rescue-round-title">{round.label}</h2></div>
        <dl><div><dt>Progress</dt><dd>{progress}</dd></div><div><dt>Score</dt><dd>{score.toLocaleString()}</dd></div><div><dt>Streak</dt><dd>{streak}</dd></div></dl>
      </header>
      <div className="rescue-grid">
        <article className="rescue-brief"><span>Analyst brief</span><p>{round.brief}</p><strong>Classify the receipt.</strong></article>
        <article className="rescue-receipt" aria-label="Simulated AI service receipt">
          <div className="rescue-receipt-top"><span>PV-RCP / SIMULATED</span><span>{round.id}</span></div>
          <dl>{round.receipt.map((item) => <div key={item.field} data-signal={item.signal}><dt>{item.field}</dt><dd>{item.value}</dd></div>)}</dl>
        </article>
      </div>
      <div className="rescue-controls">
        {(["valid", "failed", "tampered"] as Choice[]).map((value) => (
          <button key={value} disabled={Boolean(choice)} className={choice ? (value === round.expected ? "is-correct" : value === choice ? "is-wrong" : "") : ""} onClick={() => answer(value)}>
            <span>{value === "valid" ? "✓" : value === "failed" ? "!" : "⌁"}</span>{value}
          </button>
        ))}
      </div>
      <div className="rescue-share-row"><button onClick={copyChallenge}>Copy this challenge link <span aria-hidden="true">↗</span></button>{shareStatus ? <span role="status">{shareStatus}</span> : <span>Invite another reviewer to classify the same receipt.</span>}</div>
      {choice && <div className={`rescue-feedback ${choice === round.expected ? "correct" : "wrong"}`} role="status"><div><strong>{choice === round.expected ? "Correct classification" : `Not quite — this receipt is ${round.expected}`}</strong><p>{round.explanation}</p></div><button onClick={next}>{index === rounds.length - 1 ? "See results" : "Next receipt"} <span aria-hidden="true">→</span></button></div>}
      <p className="rescue-boundary">Training data is simulated. The game demonstrates deterministic receipt inspection; it does not independently prove real-world evidence.</p>
    </section>
  );
}
