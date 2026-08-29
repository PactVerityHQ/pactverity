import { ApiInputError } from "./api-response";

const CONSENT_VERSION = "2026-08-29";
const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS receipt_challenge_submissions (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_name TEXT NOT NULL,
  public_url TEXT NOT NULL,
  evidence_url TEXT NOT NULL,
  track TEXT NOT NULL,
  environment TEXT NOT NULL,
  reproduction_command TEXT NOT NULL,
  receipt_hash TEXT NOT NULL,
  result_summary TEXT NOT NULL,
  status TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  submitted_at TEXT NOT NULL,
  verified_at TEXT
)`;
const CREATE_STATUS_INDEX = "CREATE INDEX IF NOT EXISTS receipt_challenge_submissions_status_submitted_idx ON receipt_challenge_submissions (status, submitted_at DESC)";
const CREATE_HASH_INDEX = "CREATE INDEX IF NOT EXISTS receipt_challenge_submissions_receipt_hash_idx ON receipt_challenge_submissions (receipt_hash)";

async function database() {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("Receipt Challenge database is unavailable.");
  await env.DB.batch([
    env.DB.prepare(CREATE_TABLE),
    env.DB.prepare(CREATE_STATUS_INDEX),
    env.DB.prepare(CREATE_HASH_INDEX),
  ]);
  return env.DB;
}

function text(value: unknown, label: string, maximum: number, minimum = 1) {
  if (typeof value !== "string") throw new ApiInputError(422, `${label} is required.`);
  const cleaned = value.trim();
  if (cleaned.length < minimum || cleaned.length > maximum) throw new ApiInputError(422, `${label} must be between ${minimum} and ${maximum} characters.`);
  return cleaned;
}

function email(value: unknown) {
  const cleaned = text(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) throw new ApiInputError(422, "Enter a valid email address.");
  return cleaned;
}

function publicUrl(value: unknown, label: string) {
  const cleaned = text(value, label, 500);
  try {
    const url = new URL(cleaned);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("protocol");
    return url.toString();
  } catch {
    throw new ApiInputError(422, `${label} must be a public HTTP or HTTPS URL.`);
  }
}

export async function submitReceiptChallenge(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiInputError(422, "Challenge submission details are required.");
  const data = input as Record<string, unknown>;
  if (data.website) return { accepted: true, reference: "received", status: "submitted" };
  if (data.consent !== true) throw new ApiInputError(422, "Consent is required to submit evidence for review.");
  const track = text(data.track, "Challenge track", 40);
  if (!new Set(["known-answer", "failure-path", "integration"]).has(track)) throw new ApiInputError(422, "Select a valid challenge track.");
  const receiptHash = text(data.receiptHash, "Receipt SHA-256", 64, 64).toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(receiptHash)) throw new ApiInputError(422, "Receipt SHA-256 must contain exactly 64 hexadecimal characters.");

  const submission = {
    id: crypto.randomUUID(),
    displayName: text(data.displayName, "Public display name", 120),
    email: email(data.email),
    projectName: text(data.projectName, "Project name", 160),
    publicUrl: publicUrl(data.publicUrl, "Public project URL"),
    evidenceUrl: publicUrl(data.evidenceUrl, "Public evidence URL"),
    track,
    environment: text(data.environment, "Environment", 500, 20),
    reproductionCommand: text(data.reproductionCommand, "Reproduction command", 2_000, 10),
    receiptHash,
    resultSummary: text(data.resultSummary, "Result summary", 2_000, 40),
    submittedAt: new Date().toISOString(),
  };
  const d1 = await database();
  const duplicate = await d1.prepare("SELECT id FROM receipt_challenge_submissions WHERE receipt_hash = ? LIMIT 1").bind(receiptHash).first();
  if (duplicate) throw new ApiInputError(409, "This receipt hash has already been submitted.");
  await d1.prepare(`INSERT INTO receipt_challenge_submissions (
    id, display_name, email, project_name, public_url, evidence_url, track,
    environment, reproduction_command, receipt_hash, result_summary, status,
    consent_version, submitted_at, verified_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?, NULL)`)
    .bind(submission.id, submission.displayName, submission.email, submission.projectName, submission.publicUrl, submission.evidenceUrl, submission.track, submission.environment, submission.reproductionCommand, submission.receiptHash, submission.resultSummary, CONSENT_VERSION, submission.submittedAt)
    .run();
  return { accepted: true, reference: submission.id, status: "submitted", submittedAt: submission.submittedAt };
}

export async function getReceiptChallengeLeaderboard() {
  const d1 = await database();
  const [countsResult, verifiedResult] = await d1.batch([
    d1.prepare(`SELECT COUNT(*) AS submissions,
      COALESCE(SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END), 0) AS awaiting_review,
      COALESCE(SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END), 0) AS verified
      FROM receipt_challenge_submissions`),
    d1.prepare(`SELECT id, display_name AS displayName, project_name AS projectName,
      public_url AS publicUrl, evidence_url AS evidenceUrl, track, environment,
      receipt_hash AS receiptHash, result_summary AS resultSummary,
      submitted_at AS submittedAt, verified_at AS verifiedAt
      FROM receipt_challenge_submissions WHERE status = 'verified'
      ORDER BY verified_at DESC, submitted_at ASC LIMIT 50`),
  ]);
  const counts = (countsResult.results[0] ?? {}) as Record<string, number>;
  return {
    submissions: Number(counts.submissions ?? 0),
    awaitingReview: Number(counts.awaiting_review ?? 0),
    verified: Number(counts.verified ?? 0),
    entries: verifiedResult.results,
  };
}
