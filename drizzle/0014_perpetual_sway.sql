CREATE TABLE `inspection_attachments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inspectionId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileType` varchar(100) NOT NULL,
	`fileSize` int,
	`uploadedById` int NOT NULL,
	`uploadedByName` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inspection_attachments_id` PRIMARY KEY(`id`)
);
