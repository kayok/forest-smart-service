ALTER TABLE `permits` ADD `digitalSignatureHash` varchar(128);--> statement-breakpoint
ALTER TABLE `permits` ADD `verificationCode` varchar(32);--> statement-breakpoint
ALTER TABLE `permits` ADD `signedBy` varchar(255);--> statement-breakpoint
ALTER TABLE `permits` ADD `signedAt` timestamp;