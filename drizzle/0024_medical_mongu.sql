CREATE TABLE `application_assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`assignedUserId` int NOT NULL,
	`assignedUserName` varchar(255),
	`assignedRole` varchar(50),
	`assignedDivision` varchar(50),
	`assignedRegionalOffice` varchar(50),
	`workflowStep` varchar(50),
	`assignedBy` varchar(50) NOT NULL DEFAULT 'system',
	`assignedByUserId` int,
	`matchedRuleId` int,
	`status` varchar(20) NOT NULL DEFAULT 'active',
	`notes` text,
	`assignedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `application_assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `auto_assign_rules` MODIFY COLUMN `assignToUserId` int;--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `workflowStep` varchar(50);--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `assignToRole` varchar(50);--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `assignToDivision` varchar(50);--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `assignToRegionalOffice` varchar(50);--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `ruleName` varchar(255);--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `ruleDescription` text;--> statement-breakpoint
ALTER TABLE `auto_assign_rules` ADD `routingStrategy` varchar(30) DEFAULT 'least_loaded' NOT NULL;