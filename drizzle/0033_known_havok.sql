CREATE TABLE `permit_condition_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`serviceType` varchar(100) NOT NULL,
	`conditions` json NOT NULL,
	`headerTh` varchar(500) DEFAULT 'ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้',
	`headerEn` varchar(500) DEFAULT 'The permit holder must comply with the conditions attached to this permit.',
	`isDefault` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdBy` int,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `permit_condition_templates_id` PRIMARY KEY(`id`)
);
