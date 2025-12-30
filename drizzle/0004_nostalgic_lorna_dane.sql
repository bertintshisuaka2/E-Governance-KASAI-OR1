CREATE TABLE `entity_projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` enum('infrastructure','education','health','agriculture','water','electricity','security','other') NOT NULL,
	`budget` int,
	`spent` int DEFAULT 0,
	`startDate` timestamp,
	`endDate` timestamp,
	`progress` int DEFAULT 0,
	`status` enum('planned','in_progress','completed','suspended','cancelled') NOT NULL DEFAULT 'planned',
	`contractor` varchar(255),
	`supervisorId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `entity_projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `entity_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityId` int NOT NULL,
	`reportType` enum('monthly','quarterly','annual','special') NOT NULL,
	`title` varchar(255) NOT NULL,
	`period` varchar(50) NOT NULL,
	`population` int,
	`births` int,
	`deaths` int,
	`marriages` int,
	`revenueCollected` int,
	`expenditures` int,
	`projects` int,
	`projectsCompleted` int,
	`issues` text,
	`achievements` text,
	`recommendations` text,
	`submittedBy` int,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`status` enum('draft','submitted','reviewed','approved') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `entity_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `territorial_entities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('province','ville','commune','secteur','chefferie','groupement','village') NOT NULL,
	`parentId` int,
	`code` varchar(20),
	`population` int,
	`area` int,
	`chiefName` varchar(255),
	`chiefTitle` varchar(100),
	`chiefPhone` varchar(20),
	`chiefEmail` varchar(255),
	`address` text,
	`latitude` varchar(20),
	`longitude` varchar(20),
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `territorial_entities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `toll_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stationId` int NOT NULL,
	`vehicleType` enum('moto','voiture','minibus','bus','camion_leger','camion_lourd','remorque') NOT NULL,
	`plateNumber` varchar(20),
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','mobile_money','card') NOT NULL DEFAULT 'cash',
	`receiptNumber` varchar(50),
	`collectorId` int,
	`notes` text,
	`paidAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `toll_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `toll_rates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stationId` int NOT NULL,
	`vehicleType` enum('moto','voiture','minibus','bus','camion_leger','camion_lourd','remorque') NOT NULL,
	`rate` int NOT NULL,
	`description` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `toll_rates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `toll_stations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(255) NOT NULL,
	`route` varchar(255) NOT NULL,
	`type` enum('national','provincial','local') NOT NULL DEFAULT 'provincial',
	`status` enum('active','inactive','maintenance') NOT NULL DEFAULT 'active',
	`dailyTarget` int DEFAULT 0,
	`latitude` varchar(20),
	`longitude` varchar(20),
	`managerId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `toll_stations_id` PRIMARY KEY(`id`)
);
