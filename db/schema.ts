import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const publicReceiptEvents = sqliteTable("public_receipt_events", {
  payloadHash: text("payload_hash").primaryKey(),
  outcome: text("outcome").notNull(),
  engineVersion: text("engine_version").notNull(),
  checksPassed: integer("checks_passed").notNull(),
  checksFailed: integer("checks_failed").notNull(),
  signatureStatus: text("signature_status").notNull(),
  receiptIssuedAt: text("receipt_issued_at").notNull(),
  submittedAt: text("submitted_at").notNull(),
}, (table) => [index("public_receipt_events_submitted_at_idx").on(table.submittedAt)]);

export const developerApplications = sqliteTable("developer_applications", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  projectName: text("project_name").notNull(),
  publicUrl: text("public_url").notNull(),
  track: text("track").notNull(),
  proposal: text("proposal").notNull(),
  evidencePlan: text("evidence_plan").notNull(),
  status: text("status").notNull(),
  consentVersion: text("consent_version").notNull(),
  submittedAt: text("submitted_at").notNull(),
}, (table) => [
  index("developer_applications_submitted_at_idx").on(table.submittedAt),
  index("developer_applications_status_idx").on(table.status),
]);

export const newsletterSubscribers = sqliteTable("newsletter_subscribers", {
  email: text("email").primaryKey(),
  status: text("status").notNull(),
  source: text("source").notNull(),
  consentVersion: text("consent_version").notNull(),
  subscribedAt: text("subscribed_at").notNull(),
});

export const partnershipInquiries = sqliteTable("partnership_inquiries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  organisation: text("organisation").notNull(),
  publicUrl: text("public_url").notNull(),
  useCase: text("use_case").notNull(),
  evidenceSignals: text("evidence_signals").notNull(),
  pilotGoal: text("pilot_goal").notNull(),
  status: text("status").notNull(),
  consentVersion: text("consent_version").notNull(),
  submittedAt: text("submitted_at").notNull(),
}, (table) => [
  index("partnership_inquiries_submitted_at_idx").on(table.submittedAt),
  index("partnership_inquiries_status_idx").on(table.status),
]);

export const receiptChallengeSubmissions = sqliteTable("receipt_challenge_submissions", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  email: text("email").notNull(),
  projectName: text("project_name").notNull(),
  publicUrl: text("public_url").notNull(),
  evidenceUrl: text("evidence_url").notNull(),
  track: text("track").notNull(),
  environment: text("environment").notNull(),
  reproductionCommand: text("reproduction_command").notNull(),
  receiptHash: text("receipt_hash").notNull(),
  resultSummary: text("result_summary").notNull(),
  status: text("status").notNull(),
  consentVersion: text("consent_version").notNull(),
  submittedAt: text("submitted_at").notNull(),
  verifiedAt: text("verified_at"),
}, (table) => [
  index("receipt_challenge_submissions_status_submitted_idx").on(table.status, table.submittedAt),
  index("receipt_challenge_submissions_receipt_hash_idx").on(table.receiptHash),
]);
