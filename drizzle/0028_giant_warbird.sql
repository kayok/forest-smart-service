CREATE TABLE `external_verifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`agencyCode` varchar(50) NOT NULL,
	`agencyName` varchar(255) NOT NULL,
	`status` enum('pending','in_progress','passed','failed','error','expired','not_required') NOT NULL DEFAULT 'pending',
	`requestedAt` timestamp,
	`respondedAt` timestamp,
	`requestData` json,
	`responseData` json,
	`expiresAt` timestamp,
	`requestedById` int,
	`requestedByName` varchar(255),
	`errorMessage` text,
	`retryCount` int DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `external_verifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `verification_gates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`gateType` enum('external_verification','field_inspection','governor_approval','committee_approval') NOT NULL,
	`status` enum('pending','in_progress','passed','failed','waived','not_required') NOT NULL DEFAULT 'pending',
	`requiredAgencies` json,
	`passedAt` timestamp,
	`failedAt` timestamp,
	`waivedById` int,
	`waivedByName` varchar(255),
	`waivedReason` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verification_gates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `applications` MODIFY COLUMN `status` enum('draft','pending_documents','submitted','under_review','pending_verification','pending_inspection','additional_docs_required','officer_approved','governor_review','governor_approved','committee_review','committee_approved','payment_pending','payment_completed','permit_issued','rejected','cancelled','expired') NOT NULL DEFAULT 'draft';