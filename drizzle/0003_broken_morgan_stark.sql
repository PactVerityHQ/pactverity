CREATE TABLE `partnership_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`organisation` text NOT NULL,
	`public_url` text NOT NULL,
	`use_case` text NOT NULL,
	`evidence_signals` text NOT NULL,
	`pilot_goal` text NOT NULL,
	`status` text NOT NULL,
	`consent_version` text NOT NULL,
	`submitted_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `partnership_inquiries_submitted_at_idx` ON `partnership_inquiries` (`submitted_at`);--> statement-breakpoint
CREATE INDEX `partnership_inquiries_status_idx` ON `partnership_inquiries` (`status`);