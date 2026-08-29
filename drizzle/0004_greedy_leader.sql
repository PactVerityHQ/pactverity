CREATE TABLE `receipt_challenge_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`email` text NOT NULL,
	`project_name` text NOT NULL,
	`public_url` text NOT NULL,
	`evidence_url` text NOT NULL,
	`track` text NOT NULL,
	`environment` text NOT NULL,
	`reproduction_command` text NOT NULL,
	`receipt_hash` text NOT NULL,
	`result_summary` text NOT NULL,
	`status` text NOT NULL,
	`consent_version` text NOT NULL,
	`submitted_at` text NOT NULL,
	`verified_at` text
);
--> statement-breakpoint
CREATE INDEX `receipt_challenge_submissions_status_submitted_idx` ON `receipt_challenge_submissions` (`status`,`submitted_at`);--> statement-breakpoint
CREATE INDEX `receipt_challenge_submissions_receipt_hash_idx` ON `receipt_challenge_submissions` (`receipt_hash`);