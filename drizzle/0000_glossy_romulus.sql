CREATE TABLE `public_receipt_events` (
	`payload_hash` text PRIMARY KEY NOT NULL,
	`outcome` text NOT NULL,
	`engine_version` text NOT NULL,
	`checks_passed` integer NOT NULL,
	`checks_failed` integer NOT NULL,
	`signature_status` text NOT NULL,
	`receipt_issued_at` text NOT NULL,
	`submitted_at` text NOT NULL
);
