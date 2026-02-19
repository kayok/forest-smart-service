CREATE TABLE `verification_checklist_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`checkItemKey` varchar(100) NOT NULL,
	`checkItemLabel` varchar(500) NOT NULL,
	`category` varchar(100) NOT NULL,
	`status` enum('pending','passed','failed') NOT NULL DEFAULT 'pending',
	`remarks` text,
	`reviewerId` int,
	`reviewerName` varchar(255),
	`reviewerPosition` varchar(255),
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verification_checklist_items_id` PRIMARY KEY(`id`)
);
