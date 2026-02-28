CREATE TABLE `officer_signatures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`signatureUrl` text NOT NULL,
	`signatureType` enum('draw','upload') NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT true,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `officer_signatures_id` PRIMARY KEY(`id`)
);
