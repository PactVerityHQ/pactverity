CREATE TABLE `developer_applications` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`project_name` text NOT NULL,
	`public_url` text NOT NULL,
	`track` text NOT NULL,
	`proposal` text NOT NULL,
	`evidence_plan` text NOT NULL,
	`status` text NOT NULL,
	`consent_version` text NOT NULL,
	`submitted_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `developer_applications_submitted_at_idx` ON `developer_applications` (`submitted_at`);--> statement-breakpoint
CREATE INDEX `developer_applications_status_idx` ON `developer_applications` (`status`);--> statement-breakpoint
CREATE TABLE `newsletter_subscribers` (
	`email` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`source` text NOT NULL,
	`consent_version` text NOT NULL,
	`subscribed_at` text NOT NULL
);
