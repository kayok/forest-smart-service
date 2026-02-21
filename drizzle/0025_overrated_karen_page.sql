ALTER TABLE `notification_preferences` ADD `assignmentNotify` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `reassignmentNotify` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `escalationNotify` boolean DEFAULT true NOT NULL;