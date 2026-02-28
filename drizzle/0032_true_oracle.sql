CREATE TABLE `pdpa_consents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`consentType` enum('privacy_policy','terms_of_service','data_collection','all') NOT NULL,
	`consentVersion` varchar(20) NOT NULL DEFAULT '1.0',
	`accepted` boolean NOT NULL,
	`ipAddress` varchar(45),
	`userAgent` text,
	`consentedAt` timestamp NOT NULL DEFAULT (now()),
	`revokedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pdpa_consents_id` PRIMARY KEY(`id`)
);
