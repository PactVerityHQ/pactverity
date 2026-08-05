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
