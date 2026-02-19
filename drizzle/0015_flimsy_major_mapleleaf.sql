CREATE TABLE `faq_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`labelTh` varchar(255) NOT NULL,
	`labelEn` varchar(255) NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `faq_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `faq_categories_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `faq_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`faqId` varchar(100) NOT NULL,
	`categoryCode` varchar(50) NOT NULL,
	`questionTh` text NOT NULL,
	`questionEn` text NOT NULL,
	`answerTh` text NOT NULL,
	`answerEn` text NOT NULL,
	`keywords` json NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdBy` int,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `faq_entries_id` PRIMARY KEY(`id`),
	CONSTRAINT `faq_entries_faqId_unique` UNIQUE(`faqId`)
);
