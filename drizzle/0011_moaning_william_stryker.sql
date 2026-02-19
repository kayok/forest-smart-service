CREATE TABLE `application_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`serviceType` varchar(50) NOT NULL,
	`applicantType` varchar(20) DEFAULT 'individual',
	`locationProvince` varchar(100),
	`formData` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `application_templates_id` PRIMARY KEY(`id`)
);
