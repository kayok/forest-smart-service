ALTER TABLE `site_inspections` ADD `signatureUrl` text;--> statement-breakpoint
ALTER TABLE `site_inspections` ADD `signedByName` varchar(255);--> statement-breakpoint
ALTER TABLE `site_inspections` ADD `signedAt` timestamp;