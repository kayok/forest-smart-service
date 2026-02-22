CREATE TABLE `permission_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`nameTh` varchar(200),
	`description` text,
	`descriptionTh` text,
	`tier` varchar(50),
	`permissions` json NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `permission_templates_id` PRIMARY KEY(`id`)
);
