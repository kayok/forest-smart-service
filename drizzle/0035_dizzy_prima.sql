CREATE TABLE `email_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`templateCode` varchar(100) NOT NULL,
	`category` enum('status_change','document_revision','payment','permit','sla','assignment','system') NOT NULL,
	`subjectTh` varchar(500) NOT NULL,
	`subjectEn` varchar(500) NOT NULL,
	`bodyTh` text NOT NULL,
	`bodyEn` text NOT NULL,
	`variables` json NOT NULL,
	`description` text,
	`descriptionTh` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdBy` int,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `email_templates_templateCode_unique` UNIQUE(`templateCode`)
);
--> statement-breakpoint
ALTER TABLE `permits` ADD `signatureImageUrl` text;