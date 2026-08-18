import { ApiInputError } from "./api-response";

const CONSENT_VERSION = "2026-08-16";

const CREATE_APPLICATIONS_TABLE = `CREATE TABLE IF NOT EXISTS developer_applications (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_name TEXT NOT NULL,
  public_url TEXT NOT NULL,
  track TEXT NOT NULL,
  proposal TEXT NOT NULL,
  evidence_plan TEXT NOT NULL,
  status TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  submitted_at TEXT NOT NULL
)`;

const CREATE_APPLICATIONS_TIME_INDEX = "CREATE INDEX IF NOT EXISTS developer_applications_submitted_at_idx ON developer_applications (submitted_at DESC)";
const CREATE_APPLICATIONS_STATUS_INDEX = "CREATE INDEX IF NOT EXISTS developer_applications_status_idx ON developer_applications (status)";

const CREATE_SUBSCRIBERS_TABLE = `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL,
  source TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  subscribed_at TEXT NOT NULL
)`;

const CREATE_PARTNERSHIP_INQUIRIES_TABLE = `CREATE TABLE IF NOT EXISTS partnership_inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organisation TEXT NOT NULL,
  public_url TEXT NOT NULL,
  use_case TEXT NOT NULL,
  evidence_signals TEXT NOT NULL,
  pilot_goal TEXT NOT NULL,
  status TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  submitted_at TEXT NOT NULL
)`;

const CREATE_PARTNERSHIP_TIME_INDEX = "CREATE INDEX IF NOT EXISTS partnership_inquiries_submitted_at_idx ON partnership_inquiries (submitted_at DESC)";
const CREATE_PARTNERSHIP_STATUS_INDEX = "CREATE INDEX IF NOT EXISTS partnership_inquiries_status_idx ON partnership_inquiries (status)";

async function ensureGrowthSchema() {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("Growth intake database is unavailable.");
  await env.DB.batch([
    env.DB.prepare(CREATE_APPLICATIONS_TABLE),
    env.DB.prepare(CREATE_APPLICATIONS_TIME_INDEX),
    env.DB.prepare(CREATE_APPLICATIONS_STATUS_INDEX),
    env.DB.prepare(CREATE_SUBSCRIBERS_TABLE),
    env.DB.prepare(CREATE_PARTNERSHIP_INQUIRIES_TABLE),
    env.DB.prepare(CREATE_PARTNERSHIP_TIME_INDEX),
    env.DB.prepare(CREATE_PARTNERSHIP_STATUS_INDEX),
  ]);
  return env.DB;
}

function cleanString(value: unknown, label: string, maximum: number, minimum = 1) {
  if (typeof value !== "string") throw new ApiInputError(422, `${label} is required.`);
  const cleaned = value.trim();
  if (cleaned.length < minimum || cleaned.length > maximum) {
    throw new ApiInputError(422, `${label} must be between ${minimum} and ${maximum} characters.`);
  }
  return cleaned;
}

function cleanEmail(value: unknown) {
  const email = cleanString(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiInputError(422, "Enter a valid email address.");
  return email;
}

function cleanUrl(value: unknown) {
  const candidate = cleanString(value, "Public project URL", 500);
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new ApiInputError(422, "Enter a valid public project URL.");
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new ApiInputError(422, "Public project URL must use HTTP or HTTPS.");
  return parsed.toString();
}

export async function createDeveloperApplication(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiInputError(422, "Application details are required.");
  const data = input as Record<string, unknown>;
  if (data.website) return { accepted: true, reference: "received" };
  if (data.consent !== true) throw new ApiInputError(422, "Consent is required to submit an application.");
  const allowedTracks = new Set(["ai-agent", "api-sla", "evidence-adapter"]);
  const track = cleanString(data.track, "Challenge track", 40);
  if (!allowedTracks.has(track)) throw new ApiInputError(422, "Select a valid challenge track.");

  const application = {
    id: crypto.randomUUID(),
    name: cleanString(data.name, "Name", 120),
    email: cleanEmail(data.email),
    projectName: cleanString(data.projectName, "Project name", 160),
    publicUrl: cleanUrl(data.publicUrl),
    track,
    proposal: cleanString(data.proposal, "Proposal", 3_000, 80),
    evidencePlan: cleanString(data.evidencePlan, "Evidence plan", 3_000, 80),
    submittedAt: new Date().toISOString(),
  };
  const db = await ensureGrowthSchema();
  await db.prepare(`INSERT INTO developer_applications (
    id, name, email, project_name, public_url, track, proposal, evidence_plan,
    status, consent_version, submitted_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`)
    .bind(application.id, application.name, application.email, application.projectName, application.publicUrl, application.track, application.proposal, application.evidencePlan, CONSENT_VERSION, application.submittedAt)
    .run();
  return { accepted: true, reference: application.id, submittedAt: application.submittedAt };
}

export async function subscribeToUpdates(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiInputError(422, "Subscription details are required.");
  const data = input as Record<string, unknown>;
  if (data.website) return { subscribed: true };
  if (data.consent !== true) throw new ApiInputError(422, "Consent is required to subscribe.");
  const email = cleanEmail(data.email);
  const source = typeof data.source === "string" && /^[a-z0-9-]{1,40}$/.test(data.source) ? data.source : "website";
  const subscribedAt = new Date().toISOString();
  const db = await ensureGrowthSchema();
  await db.prepare(`INSERT INTO newsletter_subscribers (email, status, source, consent_version, subscribed_at)
    VALUES (?, 'active', ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET status = 'active', source = excluded.source, consent_version = excluded.consent_version`)
    .bind(email, source, CONSENT_VERSION, subscribedAt)
    .run();
  return { subscribed: true, subscribedAt };
}

export async function createPartnershipInquiry(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiInputError(422, "Partnership details are required.");
  const data = input as Record<string, unknown>;
  if (data.website) return { accepted: true, reference: "received" };
  if (data.consent !== true) throw new ApiInputError(422, "Consent is required to submit an enquiry.");

  const inquiry = {
    id: crypto.randomUUID(),
    name: cleanString(data.name, "Name", 120),
    email: cleanEmail(data.email),
    organisation: cleanString(data.organisation, "Organisation", 160),
    publicUrl: cleanUrl(data.publicUrl),
    useCase: cleanString(data.useCase, "Use case", 2_500, 80),
    evidenceSignals: cleanString(data.evidenceSignals, "Evidence signals", 2_500, 40),
    pilotGoal: cleanString(data.pilotGoal, "Pilot goal", 2_500, 60),
    submittedAt: new Date().toISOString(),
  };

  const db = await ensureGrowthSchema();
  await db.prepare(`INSERT INTO partnership_inquiries (
    id, name, email, organisation, public_url, use_case, evidence_signals,
    pilot_goal, status, consent_version, submitted_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`)
    .bind(inquiry.id, inquiry.name, inquiry.email, inquiry.organisation, inquiry.publicUrl, inquiry.useCase, inquiry.evidenceSignals, inquiry.pilotGoal, CONSENT_VERSION, inquiry.submittedAt)
    .run();
  return { accepted: true, reference: inquiry.id, submittedAt: inquiry.submittedAt };
}
