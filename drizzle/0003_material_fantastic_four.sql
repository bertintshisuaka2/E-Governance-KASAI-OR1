CREATE TABLE `announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(256) NOT NULL,
	`content` text NOT NULL,
	`category` enum('general','policy','event','emergency','press_release') NOT NULL,
	`priority` enum('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
	`isPublic` boolean NOT NULL DEFAULT true,
	`publishedAt` timestamp,
	`expiresAt` timestamp,
	`attachmentUrl` text,
	`viewCount` int DEFAULT 0,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `budget_allocations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fiscalYear` int NOT NULL,
	`department` varchar(128) NOT NULL,
	`category` enum('personnel','operations','infrastructure','programs','other') NOT NULL,
	`allocatedAmount` decimal(18,2) NOT NULL,
	`spentAmount` decimal(18,2) DEFAULT '0',
	`currency` varchar(3) NOT NULL DEFAULT 'CDF',
	`status` enum('draft','approved','active','closed') NOT NULL DEFAULT 'draft',
	`approvedBy` int,
	`approvedAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `budget_allocations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `citizen_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feedbackNumber` varchar(32) NOT NULL,
	`citizenName` varchar(256) NOT NULL,
	`citizenPhone` varchar(20),
	`citizenEmail` varchar(320),
	`category` enum('complaint','suggestion','inquiry','appreciation') NOT NULL,
	`subject` varchar(256) NOT NULL,
	`message` text NOT NULL,
	`department` varchar(128),
	`status` enum('new','in_review','responded','closed') NOT NULL DEFAULT 'new',
	`response` text,
	`respondedBy` int,
	`respondedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `citizen_feedback_id` PRIMARY KEY(`id`),
	CONSTRAINT `citizen_feedback_feedbackNumber_unique` UNIQUE(`feedbackNumber`)
);
--> statement-breakpoint
CREATE TABLE `document_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestNumber` varchar(32) NOT NULL,
	`citizenName` varchar(256) NOT NULL,
	`citizenPhone` varchar(20) NOT NULL,
	`citizenEmail` varchar(320),
	`citizenAddress` text,
	`documentType` enum('birth_certificate','residence_certificate','business_permit','land_title','tax_clearance','other') NOT NULL,
	`purpose` text,
	`status` enum('submitted','processing','ready','delivered','rejected') NOT NULL DEFAULT 'submitted',
	`rejectionReason` text,
	`processedBy` int,
	`deliveredAt` timestamp,
	`estimatedDate` date,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `document_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `document_requests_requestNumber_unique` UNIQUE(`requestNumber`)
);
--> statement-breakpoint
CREATE TABLE `expenditures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`expenditureNumber` varchar(32) NOT NULL,
	`budgetAllocationId` int NOT NULL,
	`description` varchar(512) NOT NULL,
	`amount` decimal(18,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'CDF',
	`vendor` varchar(256),
	`invoiceNumber` varchar(64),
	`status` enum('pending','approved','paid','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`approvedAt` timestamp,
	`paidAt` timestamp,
	`attachmentUrl` text,
	`notes` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `expenditures_id` PRIMARY KEY(`id`),
	CONSTRAINT `expenditures_expenditureNumber_unique` UNIQUE(`expenditureNumber`)
);
--> statement-breakpoint
CREATE TABLE `group_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`senderId` int NOT NULL,
	`content` text NOT NULL,
	`attachmentUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `group_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `message_group_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('member','admin') NOT NULL DEFAULT 'member',
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `message_group_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `message_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `message_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`subject` varchar(256),
	`content` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`attachmentUrl` text,
	`parentMessageId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
