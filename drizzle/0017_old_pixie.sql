CREATE TABLE `archived_conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`conversationKey` varchar(100) NOT NULL,
	`archivedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `archived_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auto_assign_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`province` varchar(100),
	`serviceType` varchar(50),
	`assignToUserId` int NOT NULL,
	`assignToUserName` varchar(255),
	`priority` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `auto_assign_rules_id` PRIMARY KEY(`id`)
);
