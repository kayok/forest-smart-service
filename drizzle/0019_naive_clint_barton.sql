ALTER TABLE `application_documents` ADD `versionNumber` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `application_documents` ADD `parentDocumentId` int;--> statement-breakpoint
ALTER TABLE `application_documents` ADD `isLatest` boolean DEFAULT true NOT NULL;