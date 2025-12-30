CREATE TABLE `correspondences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referenceNumber` varchar(64) NOT NULL,
	`subject` varchar(512) NOT NULL,
	`content` text,
	`type` enum('incoming','outgoing','internal') NOT NULL,
	`status` enum('draft','pending','approved','sent','archived') NOT NULL DEFAULT 'draft',
	`priority` enum('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
	`sender` varchar(256),
	`recipient` varchar(256),
	`department` varchar(128),
	`attachmentUrl` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `correspondences_id` PRIMARY KEY(`id`),
	CONSTRAINT `correspondences_referenceNumber_unique` UNIQUE(`referenceNumber`)
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseCode` varchar(32) NOT NULL,
	`title` varchar(256) NOT NULL,
	`description` text,
	`category` enum('software_dev','qa_testing','electrical','maintenance','other') NOT NULL,
	`centerId` int,
	`duration` int,
	`durationUnit` varchar(16) DEFAULT 'weeks',
	`maxStudents` int DEFAULT 30,
	`currentStudents` int DEFAULT 0,
	`instructorName` varchar(256),
	`startDate` date,
	`endDate` date,
	`status` enum('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `courses_id` PRIMARY KEY(`id`),
	CONSTRAINT `courses_courseCode_unique` UNIQUE(`courseCode`)
);
--> statement-breakpoint
CREATE TABLE `crops` (
	`id` int AUTO_INCREMENT NOT NULL,
	`farmerId` int NOT NULL,
	`cropType` enum('manioc','mais','riz','other') NOT NULL,
	`season` varchar(32) NOT NULL,
	`year` int NOT NULL,
	`plantedArea` decimal(10,2),
	`expectedYield` decimal(10,2),
	`actualYield` decimal(10,2),
	`yieldUnit` varchar(16) DEFAULT 'kg',
	`status` enum('planted','growing','harvested','sold') NOT NULL DEFAULT 'planted',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crops_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(256) NOT NULL,
	`description` text,
	`category` enum('decree','circular','report','contract','other') NOT NULL,
	`fileUrl` text NOT NULL,
	`fileType` varchar(64),
	`fileSize` int,
	`department` varchar(128),
	`isPublic` boolean NOT NULL DEFAULT false,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `farmers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`farmerId` varchar(32) NOT NULL,
	`firstName` varchar(128) NOT NULL,
	`lastName` varchar(128) NOT NULL,
	`gender` enum('male','female','other') NOT NULL,
	`dateOfBirth` date,
	`phone` varchar(20),
	`village` varchar(128),
	`territory` varchar(128),
	`farmSize` decimal(10,2),
	`farmSizeUnit` varchar(16) DEFAULT 'hectares',
	`primaryCrop` enum('manioc','mais','riz','other'),
	`cooperativeName` varchar(256),
	`subsidyEligible` boolean DEFAULT false,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `farmers_id` PRIMARY KEY(`id`),
	CONSTRAINT `farmers_farmerId_unique` UNIQUE(`farmerId`)
);
--> statement-breakpoint
CREATE TABLE `freelancers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`freelancerId` varchar(32) NOT NULL,
	`firstName` varchar(128) NOT NULL,
	`lastName` varchar(128) NOT NULL,
	`email` varchar(320),
	`phone` varchar(20),
	`skills` text,
	`primarySkill` enum('web_dev','mobile_dev','design','writing','marketing','data_entry','other') NOT NULL,
	`experienceLevel` enum('beginner','intermediate','expert') NOT NULL DEFAULT 'beginner',
	`hourlyRate` decimal(10,2),
	`currency` varchar(3) DEFAULT 'USD',
	`portfolioUrl` text,
	`completedProjects` int DEFAULT 0,
	`totalEarnings` decimal(15,2) DEFAULT '0',
	`rating` decimal(3,2),
	`isAvailable` boolean DEFAULT true,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `freelancers_id` PRIMARY KEY(`id`),
	CONSTRAINT `freelancers_freelancerId_unique` UNIQUE(`freelancerId`)
);
--> statement-breakpoint
CREATE TABLE `governor_decisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`decisionNumber` varchar(64) NOT NULL,
	`title` varchar(512) NOT NULL,
	`description` text,
	`category` enum('appointment','budget','policy','infrastructure','other') NOT NULL,
	`status` enum('pending','approved','implemented','cancelled') NOT NULL DEFAULT 'pending',
	`responsibleMinistry` varchar(128),
	`deadline` date,
	`progress` int DEFAULT 0,
	`attachmentUrl` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `governor_decisions_id` PRIMARY KEY(`id`),
	CONSTRAINT `governor_decisions_decisionNumber_unique` UNIQUE(`decisionNumber`)
);
--> statement-breakpoint
CREATE TABLE `health_facilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityCode` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`type` enum('hospital','health_center','clinic','pharmacy') NOT NULL,
	`address` text,
	`territory` varchar(128),
	`directorName` varchar(256),
	`phone` varchar(20),
	`email` varchar(320),
	`bedCount` int DEFAULT 0,
	`staffCount` int DEFAULT 0,
	`hasDigitalRecords` boolean DEFAULT false,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `health_facilities_id` PRIMARY KEY(`id`),
	CONSTRAINT `health_facilities_facilityCode_unique` UNIQUE(`facilityCode`)
);
--> statement-breakpoint
CREATE TABLE `incubators` (
	`id` int AUTO_INCREMENT NOT NULL,
	`incubatorCode` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`description` text,
	`address` text,
	`territory` varchar(128),
	`managerName` varchar(256),
	`phone` varchar(20),
	`email` varchar(320),
	`capacity` int DEFAULT 20,
	`currentStartups` int DEFAULT 0,
	`servicesOffered` text,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `incubators_id` PRIMARY KEY(`id`),
	CONSTRAINT `incubators_incubatorCode_unique` UNIQUE(`incubatorCode`)
);
--> statement-breakpoint
CREATE TABLE `market_connections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`farmerId` int NOT NULL,
	`buyerName` varchar(256) NOT NULL,
	`buyerType` enum('wholesaler','retailer','cooperative','exporter','individual') NOT NULL,
	`buyerPhone` varchar(20),
	`cropType` enum('manioc','mais','riz','other') NOT NULL,
	`quantity` decimal(10,2),
	`unit` varchar(16) DEFAULT 'kg',
	`pricePerUnit` decimal(10,2),
	`totalValue` decimal(15,2),
	`status` enum('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
	`transactionDate` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `market_connections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `medical_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordNumber` varchar(64) NOT NULL,
	`patientId` varchar(32) NOT NULL,
	`patientName` varchar(256) NOT NULL,
	`dateOfBirth` date,
	`gender` enum('male','female','other'),
	`facilityId` int NOT NULL,
	`visitDate` date NOT NULL,
	`diagnosis` text,
	`treatment` text,
	`prescription` text,
	`doctorName` varchar(256),
	`followUpDate` date,
	`status` enum('active','discharged','referred') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `medical_records_id` PRIMARY KEY(`id`),
	CONSTRAINT `medical_records_recordNumber_unique` UNIQUE(`recordNumber`)
);
--> statement-breakpoint
CREATE TABLE `partnerships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`partnerName` varchar(256) NOT NULL,
	`type` enum('private_sector','diaspora','international','ngo','government') NOT NULL,
	`country` varchar(128),
	`contactPerson` varchar(256),
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`description` text,
	`contributionType` enum('financial','technical','equipment','training','other') NOT NULL,
	`contributionValue` decimal(15,2),
	`currency` varchar(3) DEFAULT 'USD',
	`startDate` date,
	`endDate` date,
	`status` enum('prospective','active','completed','suspended') NOT NULL DEFAULT 'prospective',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `partnerships_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pharmacy_inventory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`medicationName` varchar(256) NOT NULL,
	`genericName` varchar(256),
	`category` varchar(128),
	`quantity` int DEFAULT 0,
	`unit` varchar(32) DEFAULT 'units',
	`reorderLevel` int DEFAULT 10,
	`expiryDate` date,
	`batchNumber` varchar(64),
	`supplier` varchar(256),
	`unitPrice` decimal(10,2),
	`status` enum('in_stock','low_stock','out_of_stock','expired') NOT NULL DEFAULT 'in_stock',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pharmacy_inventory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `remote_training` (
	`id` int AUTO_INCREMENT NOT NULL,
	`participantId` varchar(32) NOT NULL,
	`participantName` varchar(256) NOT NULL,
	`programName` varchar(256) NOT NULL,
	`category` enum('remote_work_basics','digital_tools','freelancing','entrepreneurship','other') NOT NULL,
	`startDate` date,
	`endDate` date,
	`progress` int DEFAULT 0,
	`status` enum('enrolled','in_progress','completed','dropped') NOT NULL DEFAULT 'enrolled',
	`certificateIssued` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `remote_training_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roadmap_milestones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phaseId` int NOT NULL,
	`title` varchar(256) NOT NULL,
	`description` text,
	`module` enum('gouvernorat','recettes','agriculture','education','health','employment') NOT NULL,
	`dueDate` date,
	`completedDate` date,
	`status` enum('pending','in_progress','completed','delayed') NOT NULL DEFAULT 'pending',
	`assignedTo` varchar(256),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `roadmap_milestones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roadmap_phases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phaseName` varchar(128) NOT NULL,
	`phaseNumber` int NOT NULL,
	`description` text,
	`startDate` date,
	`endDate` date,
	`status` enum('not_started','in_progress','completed','delayed') NOT NULL DEFAULT 'not_started',
	`progress` int DEFAULT 0,
	`budget` decimal(15,2),
	`actualSpend` decimal(15,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `roadmap_phases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `schools` (
	`id` int AUTO_INCREMENT NOT NULL,
	`schoolCode` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`type` enum('primary','secondary','technical','university') NOT NULL,
	`address` text,
	`territory` varchar(128),
	`principalName` varchar(256),
	`phone` varchar(20),
	`email` varchar(320),
	`studentCount` int DEFAULT 0,
	`teacherCount` int DEFAULT 0,
	`isDigitalized` boolean DEFAULT false,
	`digitalizationPhase` enum('not_started','pilot','in_progress','completed') DEFAULT 'not_started',
	`hasInternet` boolean DEFAULT false,
	`computerCount` int DEFAULT 0,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schools_id` PRIMARY KEY(`id`),
	CONSTRAINT `schools_schoolCode_unique` UNIQUE(`schoolCode`)
);
--> statement-breakpoint
CREATE TABLE `startups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`startupId` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`description` text,
	`sector` enum('tech','agriculture','commerce','services','manufacturing','other') NOT NULL,
	`founderName` varchar(256) NOT NULL,
	`founderPhone` varchar(20),
	`founderEmail` varchar(320),
	`teamSize` int DEFAULT 1,
	`stage` enum('idea','prototype','mvp','growth','scaling') NOT NULL DEFAULT 'idea',
	`incubatorId` int,
	`fundingReceived` decimal(15,2) DEFAULT '0',
	`revenue` decimal(15,2) DEFAULT '0',
	`jobsCreated` int DEFAULT 0,
	`status` enum('active','graduated','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `startups_id` PRIMARY KEY(`id`),
	CONSTRAINT `startups_startupId_unique` UNIQUE(`startupId`)
);
--> statement-breakpoint
CREATE TABLE `student_enrollments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` varchar(32) NOT NULL,
	`studentName` varchar(256) NOT NULL,
	`courseId` int NOT NULL,
	`enrollmentDate` date NOT NULL,
	`status` enum('enrolled','in_progress','completed','dropped') NOT NULL DEFAULT 'enrolled',
	`grade` varchar(8),
	`certificateIssued` boolean DEFAULT false,
	`completionDate` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_enrollments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subsidies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`farmerId` int NOT NULL,
	`programName` varchar(256) NOT NULL,
	`type` enum('seeds','fertilizer','equipment','training','cash') NOT NULL,
	`amount` decimal(15,2),
	`currency` varchar(3) DEFAULT 'CDF',
	`status` enum('pending','approved','disbursed','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`disbursedAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subsidies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tax_payers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taxId` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`type` enum('individual','business') NOT NULL,
	`businessType` varchar(128),
	`address` text,
	`phone` varchar(20),
	`email` varchar(320),
	`sector` enum('market','transport','commerce','other') NOT NULL,
	`qrCode` varchar(256),
	`status` enum('active','suspended','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tax_payers_id` PRIMARY KEY(`id`),
	CONSTRAINT `tax_payers_taxId_unique` UNIQUE(`taxId`)
);
--> statement-breakpoint
CREATE TABLE `tax_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionId` varchar(64) NOT NULL,
	`taxPayerId` int NOT NULL,
	`taxType` enum('market_fee','transport_fee','business_license','property_tax','other') NOT NULL,
	`amount` decimal(15,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'CDF',
	`paymentMethod` enum('mobile_money','cash','bank_transfer','qr_code') NOT NULL,
	`mobileMoneyProvider` varchar(64),
	`mobileMoneyRef` varchar(128),
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`period` varchar(32),
	`notes` text,
	`collectedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tax_payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `tax_payments_transactionId_unique` UNIQUE(`transactionId`)
);
--> statement-breakpoint
CREATE TABLE `training_centers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`centerCode` varchar(32) NOT NULL,
	`name` varchar(256) NOT NULL,
	`address` text,
	`territory` varchar(128),
	`phone` varchar(20),
	`email` varchar(320),
	`capacity` int DEFAULT 0,
	`currentEnrollment` int DEFAULT 0,
	`specializations` text,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `training_centers_id` PRIMARY KEY(`id`),
	CONSTRAINT `training_centers_centerCode_unique` UNIQUE(`centerCode`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `department` varchar(128);--> statement-breakpoint
ALTER TABLE `users` ADD `position` varchar(128);--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);