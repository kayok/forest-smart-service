CREATE TABLE `notification_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`emailEnabled` boolean NOT NULL DEFAULT true,
	`smsEnabled` boolean NOT NULL DEFAULT false,
	`inAppEnabled` boolean NOT NULL DEFAULT true,
	`statusChangeNotify` boolean NOT NULL DEFAULT true,
	`paymentNotify` boolean NOT NULL DEFAULT true,
	`permitExpiryNotify` boolean NOT NULL DEFAULT true,
	`slaWarningNotify` boolean NOT NULL DEFAULT true,
	`documentRequestNotify` boolean NOT NULL DEFAULT true,
	`emailAddress` varchar(320),
	`phoneNumber` varchar(20),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notification_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notification_preferences_userId_unique` UNIQUE(`userId`)
);
