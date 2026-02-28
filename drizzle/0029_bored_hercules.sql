ALTER TABLE `external_verifications` ADD `slaDeadline` timestamp;--> statement-breakpoint
ALTER TABLE `external_verifications` ADD `escalated` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `external_verifications` ADD `escalatedAt` timestamp;--> statement-breakpoint
ALTER TABLE `external_verifications` ADD `escalatedTo` varchar(255);