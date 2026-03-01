CREATE TABLE `step_duration_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`serviceType` varchar(100),
	`fromStatus` varchar(100) NOT NULL,
	`toStatus` varchar(100) NOT NULL,
	`enteredAt` timestamp NOT NULL,
	`exitedAt` timestamp NOT NULL,
	`durationMs` int NOT NULL,
	`officerId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `step_duration_logs_id` PRIMARY KEY(`id`)
);
