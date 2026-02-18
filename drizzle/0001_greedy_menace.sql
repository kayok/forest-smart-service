CREATE TABLE `application_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`documentType` varchar(100) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileSize` int,
	`mimeType` varchar(100),
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `application_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `application_workflow` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`fromStatus` varchar(50) NOT NULL,
	`toStatus` varchar(50) NOT NULL,
	`actionBy` int NOT NULL,
	`actionByRole` varchar(50) NOT NULL,
	`actionType` varchar(50) NOT NULL,
	`comments` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `application_workflow_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationNumber` varchar(20) NOT NULL,
	`applicantId` int NOT NULL,
	`serviceType` enum('section_4_1_bangkok','section_4_1_regional','section_13_1','section_16','section_17','section_18','section_20') NOT NULL,
	`status` enum('draft','submitted','under_review','additional_docs_required','officer_approved','governor_review','governor_approved','committee_review','committee_approved','payment_pending','payment_completed','permit_issued','rejected','cancelled','expired') NOT NULL DEFAULT 'draft',
	`formData` json,
	`applicantName` varchar(255),
	`applicantType` enum('individual','juristic') DEFAULT 'individual',
	`companyName` varchar(255),
	`purpose` text,
	`locationProvince` varchar(100),
	`locationDistrict` varchar(100),
	`locationSubdistrict` varchar(100),
	`areaSize` decimal(12,2),
	`areaSizeUnit` varchar(20) DEFAULT 'rai',
	`forestAreaName` varchar(255),
	`permitDuration` int,
	`permitDurationUnit` varchar(20) DEFAULT 'years',
	`currentOfficerId` int,
	`assignedAt` timestamp,
	`slaDeadline` timestamp,
	`qualificationVerified` boolean DEFAULT false,
	`qualificationResult` json,
	`notes` text,
	`rejectionReason` text,
	`submittedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`),
	CONSTRAINT `applications_applicationNumber_unique` UNIQUE(`applicationNumber`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`userName` varchar(255),
	`action` varchar(100) NOT NULL,
	`resource` varchar(100) NOT NULL,
	`resourceId` varchar(50),
	`details` json,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('status_change','sla_warning','permit_expiry','payment_due','system','document_request') NOT NULL,
	`titleTh` varchar(255) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`messageTh` text NOT NULL,
	`messageEn` text NOT NULL,
	`relatedApplicationId` int,
	`isRead` boolean NOT NULL DEFAULT false,
	`channel` varchar(20) DEFAULT 'in_app',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payment_installments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`paymentId` int NOT NULL,
	`installmentNumber` int NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`dueDate` timestamp NOT NULL,
	`status` enum('pending','paid','overdue') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`transactionRef` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payment_installments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`paymentNumber` varchar(20) NOT NULL,
	`totalAmount` decimal(12,2) NOT NULL,
	`feeAmount` decimal(12,2) DEFAULT '0',
	`royaltyAmount` decimal(12,2) DEFAULT '0',
	`compensationAmount` decimal(12,2) DEFAULT '0',
	`status` enum('pending','partial','completed','refunded','cancelled') NOT NULL DEFAULT 'pending',
	`paymentMethod` varchar(50),
	`installmentPlan` boolean DEFAULT false,
	`totalInstallments` int DEFAULT 1,
	`paidInstallments` int DEFAULT 0,
	`qrCodeData` text,
	`receiptUrl` text,
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_paymentNumber_unique` UNIQUE(`paymentNumber`)
);
--> statement-breakpoint
CREATE TABLE `permits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`permitNumber` varchar(30) NOT NULL,
	`serviceType` varchar(50) NOT NULL,
	`holderName` varchar(255) NOT NULL,
	`holderId` int NOT NULL,
	`issuedDate` timestamp NOT NULL,
	`expiryDate` timestamp,
	`status` enum('active','expired','revoked','renewed') NOT NULL DEFAULT 'active',
	`permitDocumentUrl` text,
	`issuedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `permits_id` PRIMARY KEY(`id`),
	CONSTRAINT `permits_permitNumber_unique` UNIQUE(`permitNumber`)
);
--> statement-breakpoint
CREATE TABLE `system_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`configKey` varchar(100) NOT NULL,
	`configValue` text NOT NULL,
	`description` text,
	`updatedBy` int,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `system_config_id` PRIMARY KEY(`id`),
	CONSTRAINT `system_config_configKey_unique` UNIQUE(`configKey`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('citizen','officer','governor','committee','admin') NOT NULL DEFAULT 'citizen';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `citizenId` varchar(13);--> statement-breakpoint
ALTER TABLE `users` ADD `department` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `position` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `province` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `twoFactorEnabled` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `users` ADD `lastPasswordChange` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `failedLoginAttempts` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `lockedUntil` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `preferredLanguage` varchar(5) DEFAULT 'th';