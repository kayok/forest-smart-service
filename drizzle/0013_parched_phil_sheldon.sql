CREATE TABLE `org_units` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(20) NOT NULL,
	`unitType` enum('HQ','Regional','Regional Branch','Province') NOT NULL,
	`name` varchar(255) NOT NULL,
	`coverage` text,
	`parentCode` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `org_units_id` PRIMARY KEY(`id`),
	CONSTRAINT `org_units_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(100) NOT NULL,
	`resource` varchar(50) NOT NULL,
	`action` varchar(50) NOT NULL,
	`description` text,
	`sensitivity` enum('Normal','High','Critical') DEFAULT 'Normal',
	`auditLevel` enum('Standard','Full') DEFAULT 'Standard',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `role_change_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`requestedBy` int NOT NULL,
	`requestedByName` varchar(255),
	`currentRole` varchar(50) NOT NULL,
	`requestedRole` varchar(50) NOT NULL,
	`reason` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`reviewedBy` int,
	`reviewedByName` varchar(255),
	`reviewNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`reviewedAt` timestamp,
	CONSTRAINT `role_change_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `role_permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roleId` varchar(50) NOT NULL,
	`permissionCode` varchar(100) NOT NULL,
	`isGranted` boolean DEFAULT true,
	`conditions` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `role_permissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('citizen','officer','governor','committee','admin','RFD-SYS-ADMIN','RFD-IAM-ADMIN','RFD-SEC-ADMIN','RFD-OPS-ADMIN','RFD-HQ-PERMIT-POLICY','RFD-HQ-PERMIT-APPROVER','RFD-HQ-LAND-POLICY','RFD-HQ-LEGAL','RFD-HQ-FINANCE','RFD-HQ-AUDITOR','RFD-REG-PERMIT-SUPERVISOR','RFD-REG-INSPECTION-LEAD','RFD-REG-FIRE-CONTROL','RFD-REG-LAND-REVIEWER','RFD-REG-DIRECTOR','RFD-REG-SUPERVISOR','RFD-PROV-PERMIT-RECEIVER','RFD-PROV-PERMIT-APPROVER','RFD-PROV-INSPECTOR','RFD-PROV-FIRE-OFFICER','RFD-PROV-LAND-REVIEWER','RFD-PROV-LEGAL','RFD-PROV-FINANCE','EXT-CITIZEN','EXT-BUSINESS-REP','EXT-AGENCY-REVIEWER') NOT NULL DEFAULT 'citizen';--> statement-breakpoint
ALTER TABLE `users` ADD `orgUnitCode` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `regionCode` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `lastActiveAt` timestamp DEFAULT (now());