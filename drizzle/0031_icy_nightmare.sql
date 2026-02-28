CREATE TABLE `permit_renewals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`permitId` int NOT NULL,
	`requestedBy` int NOT NULL,
	`reason` text NOT NULL,
	`currentExpiryDate` timestamp NOT NULL,
	`requestedExpiryDate` timestamp NOT NULL,
	`newExpiryDate` timestamp,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`reviewNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `permit_renewals_id` PRIMARY KEY(`id`)
);
