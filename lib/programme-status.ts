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

const CREATE_PARTNERSHIP_TABLE = `CREATE TABLE IF NOT EXISTS partnership_inquiries (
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

const CREATE_SUBSCRIBERS_TABLE = `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL,
  source TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  subscribed_at TEXT NOT NULL
)`;

const CREATE_RECEIPTS_TABLE = `CREATE TABLE IF NOT EXISTS public_receipt_events (
  payload_hash TEXT PRIMARY KEY NOT NULL,
  outcome TEXT NOT NULL,
  engine_version TEXT NOT NULL,
  checks_passed INTEGER NOT NULL,
  checks_failed INTEGER NOT NULL,
  signature_status TEXT NOT NULL,
  receipt_issued_at TEXT NOT NULL,
  submitted_at TEXT NOT NULL
)`;

export async function getProgrammeStatus() {
  const { env } = await import("cloudflare:workers");
  const d1 = env.DB;
  if (!d1) throw new Error("Programme database is unavailable.");

  await d1.batch([
    d1.prepare(CREATE_APPLICATIONS_TABLE),
    d1.prepare(CREATE_PARTNERSHIP_TABLE),
    d1.prepare(CREATE_SUBSCRIBERS_TABLE),
    d1.prepare(CREATE_RECEIPTS_TABLE),
  ]);

  const [applicationsResult, partnersResult, subscribersResult, receiptsResult] = await d1.batch([
    d1.prepare(`SELECT
      COUNT(*) AS application_records,
      COUNT(DISTINCT LOWER(TRIM(project_name)) || '|' || track) AS distinct_proposals,
      COALESCE(SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END), 0) AS submitted,
      COALESCE(SUM(CASE WHEN status = 'selected' THEN 1 ELSE 0 END), 0) AS selected,
      COALESCE(SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END), 0) AS verified
    FROM developer_applications`),
    d1.prepare(`SELECT
      COUNT(*) AS inquiry_records,
      COALESCE(SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END), 0) AS submitted,
      COALESCE(SUM(CASE WHEN status = 'selected' THEN 1 ELSE 0 END), 0) AS selected,
      COALESCE(SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END), 0) AS verified
    FROM partnership_inquiries`),
    d1.prepare(`SELECT
      COUNT(*) AS subscriber_records,
      COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) AS active
    FROM newsletter_subscribers`),
    d1.prepare(`SELECT COUNT(*) AS published_receipts FROM public_receipt_events`),
  ]);

  const applications = (applicationsResult.results[0] ?? {}) as Record<string, number>;
  const partners = (partnersResult.results[0] ?? {}) as Record<string, number>;
  const subscribers = (subscribersResult.results[0] ?? {}) as Record<string, number>;
  const receipts = (receiptsResult.results[0] ?? {}) as Record<string, number>;

  return {
    developerApplications: {
      records: Number(applications.application_records ?? 0),
      distinctProposals: Number(applications.distinct_proposals ?? 0),
      submitted: Number(applications.submitted ?? 0),
      selected: Number(applications.selected ?? 0),
      verified: Number(applications.verified ?? 0),
    },
    designPartnerInquiries: {
      records: Number(partners.inquiry_records ?? 0),
      submitted: Number(partners.submitted ?? 0),
      selected: Number(partners.selected ?? 0),
      verified: Number(partners.verified ?? 0),
    },
    newsletter: {
      records: Number(subscribers.subscriber_records ?? 0),
      active: Number(subscribers.active ?? 0),
    },
    publicReceipts: Number(receipts.published_receipts ?? 0),
  };
}
