CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversationKey` varchar(100) NOT NULL,
	`applicationId` int,
	`senderId` int NOT NULL,
	`senderName` varchar(255),
	`senderRole` varchar(50),
	`receiverId` int,
	`content` text NOT NULL,
	`messageType` enum('text','file','system') NOT NULL DEFAULT 'text',
	`fileUrl` text,
	`fileName` varchar(255),
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
