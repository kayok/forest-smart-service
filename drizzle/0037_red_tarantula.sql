CREATE TABLE `bulk_key_batches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchName` varchar(255) NOT NULL,
	`status` enum('pending','processing','completed','partial','failed') NOT NULL DEFAULT 'pending',
	`keyAlgorithm` enum('RSA-2048','RSA-4096','ECDSA-P256','ECDSA-P384') NOT NULL DEFAULT 'RSA-2048',
	`caConfigId` int,
	`caName` varchar(255),
	`totalKeys` int NOT NULL DEFAULT 0,
	`successCount` int NOT NULL DEFAULT 0,
	`failedCount` int NOT NULL DEFAULT 0,
	`createdBy` int NOT NULL,
	`createdByName` varchar(255),
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bulk_key_batches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bulk_key_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` int NOT NULL,
	`userId` int NOT NULL,
	`userName` varchar(255),
	`userRole` varchar(100),
	`userDepartment` varchar(255),
	`status` enum('pending','processing','success','failed','skipped') NOT NULL DEFAULT 'pending',
	`signingKeyId` int,
	`fingerprint` varchar(512),
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bulk_key_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ca_health_checks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`caConfigId` int NOT NULL,
	`caName` varchar(255),
	`status` enum('healthy','degraded','down','error') NOT NULL DEFAULT 'healthy',
	`latencyMs` int,
	`responseCode` int,
	`errorMessage` text,
	`activeCertCount` int DEFAULT 0,
	`expiringCertCount` int DEFAULT 0,
	`revokedCertCount` int DEFAULT 0,
	`checkedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ca_health_checks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crl_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`signingKeyId` int,
	`userId` int,
	`userName` varchar(255),
	`certificateSerial` varchar(255),
	`fingerprint` varchar(512),
	`caConfigId` int,
	`caName` varchar(255),
	`revocationReason` enum('key_compromise','ca_compromise','affiliation_changed','superseded','cessation_of_operation','certificate_hold','privilege_withdrawn','unspecified') NOT NULL DEFAULT 'unspecified',
	`status` enum('revoked','hold','reinstated') NOT NULL DEFAULT 'revoked',
	`revokedAt` timestamp NOT NULL DEFAULT (now()),
	`revokedBy` int,
	`revokedByName` varchar(255),
	`reinstatedAt` timestamp,
	`reinstatedBy` int,
	`reinstatedByName` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crl_entries_id` PRIMARY KEY(`id`)
);
