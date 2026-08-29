import type { AssuranceReceipt } from "./proof-engine";

const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS public_receipt_events (
  payload_hash TEXT PRIMARY KEY NOT NULL,
  outcome TEXT NOT NULL,
  engine_version TEXT NOT NULL,
  checks_passed INTEGER NOT NULL,
  checks_failed INTEGER NOT NULL,
  signature_status TEXT NOT NULL,
  receipt_issued_at TEXT NOT NULL,
  submitted_at TEXT NOT NULL
)`;

const CREATE_TIME_INDEX = "CREATE INDEX IF NOT EXISTS public_receipt_events_submitted_at_idx ON public_receipt_events (submitted_at DESC)";

export type PublicReceiptSummary = {
  payloadHash: string;
  outcome: "pass" | "fail";
  engineVersion: string;
  checksPassed: number;
  checksFailed: number;
  signatureStatus: "unsigned" | "valid";
  receiptIssuedAt: string;
  submittedAt: string;
};

const RECEIPT_DIGEST_PATTERN = /^[a-f0-9]{64}$/;

export function normalizeReceiptDigest(value: string) {
  const digest = value.trim().toLowerCase();
  return RECEIPT_DIGEST_PATTERN.test(digest) ? digest : null;
}

async function ensurePublicReceiptSchema() {
  const { env } = await import("cloudflare:workers");
  const d1 = env.DB;
  if (!d1) throw new Error("Public receipt database is unavailable.");
  await d1.batch([d1.prepare(CREATE_TABLE), d1.prepare(CREATE_TIME_INDEX)]);
  return d1;
}

export async function recordPublicReceipt(receipt: AssuranceReceipt, signatureStatus: "unsigned" | "valid") {
  const d1 = await ensurePublicReceiptSchema();
  const checksPassed = receipt.checks.filter((check) => check.status === "pass").length;
  const checksFailed = receipt.checks.filter((check) => check.status === "fail").length;
  const submittedAt = new Date().toISOString();
  const result = await d1.prepare(`INSERT OR IGNORE INTO public_receipt_events (
    payload_hash, outcome, engine_version, checks_passed, checks_failed,
    signature_status, receipt_issued_at, submitted_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(receipt.payloadHash, receipt.outcome, receipt.engineVersion, checksPassed, checksFailed, signatureStatus, receipt.issuedAt, submittedAt)
    .run();

  return { stored: (result.meta.changes ?? 0) > 0, payloadHash: receipt.payloadHash, submittedAt };
}

export async function getPublicReceiptActivity() {
  const d1 = await ensurePublicReceiptSchema();
  const [totalsResult, recentResult] = await d1.batch([
    d1.prepare(`SELECT
      COUNT(*) AS submissions,
      COALESCE(SUM(CASE WHEN outcome = 'pass' THEN 1 ELSE 0 END), 0) AS passed,
      COALESCE(SUM(CASE WHEN outcome = 'fail' THEN 1 ELSE 0 END), 0) AS failed,
      COALESCE(SUM(CASE WHEN signature_status = 'valid' THEN 1 ELSE 0 END), 0) AS wallet_signed
    FROM public_receipt_events`),
    d1.prepare(`SELECT
      payload_hash AS payloadHash,
      outcome,
      engine_version AS engineVersion,
      checks_passed AS checksPassed,
      checks_failed AS checksFailed,
      signature_status AS signatureStatus,
      receipt_issued_at AS receiptIssuedAt,
      submitted_at AS submittedAt
    FROM public_receipt_events
    ORDER BY submitted_at DESC
    LIMIT 20`),
  ]);

  const totals = (totalsResult.results[0] ?? {}) as Record<string, number>;
  return {
    submissions: Number(totals.submissions ?? 0),
    passed: Number(totals.passed ?? 0),
    failed: Number(totals.failed ?? 0),
    walletSigned: Number(totals.wallet_signed ?? 0),
    recent: recentResult.results as PublicReceiptSummary[],
  };
}

export async function getPublicReceiptByHash(value: string) {
  const payloadHash = normalizeReceiptDigest(value);
  if (!payloadHash) return null;

  const d1 = await ensurePublicReceiptSchema();
  const result = await d1.prepare(`SELECT
    payload_hash AS payloadHash,
    outcome,
    engine_version AS engineVersion,
    checks_passed AS checksPassed,
    checks_failed AS checksFailed,
    signature_status AS signatureStatus,
    receipt_issued_at AS receiptIssuedAt,
    submitted_at AS submittedAt
  FROM public_receipt_events
  WHERE payload_hash = ?
  LIMIT 1`)
    .bind(payloadHash)
    .first<PublicReceiptSummary>();

  return result ?? null;
}
