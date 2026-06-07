CREATE TABLE `agentWorkflows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`workflowType` enum('compliance_audit','lab_analysis','logistics_coordination','escalation') NOT NULL,
	`status` enum('pending','in_progress','completed','failed','escalated') NOT NULL DEFAULT 'pending',
	`assignedAgent` enum('Compliance_Auditor_Agent','Lab_Results_Analyst_Agent','Logistics_Coordinator_Agent','Manager_Agent') NOT NULL,
	`feedbackLoop` text,
	`escalationReason` text,
	`resolutionSuggestion` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agentWorkflows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int,
	`alertType` enum('compliance_violation','lab_test_failed','sensor_offline','quota_threshold','shipment_delay','document_missing','other') NOT NULL,
	`severity` enum('info','warning','critical') NOT NULL DEFAULT 'info',
	`title` varchar(255) NOT NULL,
	`description` text,
	`status` enum('active','acknowledged','resolved') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `complianceDocuments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`documentType` enum('EUR.1','ONH_authorization','Cahier_des_Charges','Phytosanitary_Certificate','Health_Certificate','other') NOT NULL,
	`documentNumber` varchar(100),
	`status` enum('pending','submitted','validated','rejected','expired') NOT NULL DEFAULT 'pending',
	`validationNotes` text,
	`storageKey` varchar(255),
	`storageUrl` varchar(500),
	`expiryDate` timestamp,
	`uploadedAt` timestamp DEFAULT (now()),
	`validatedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `complianceDocuments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exporters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`registrationNumber` varchar(100) NOT NULL,
	`licenseStatus` enum('active','pending','expired','suspended') NOT NULL DEFAULT 'active',
	`licenseExpiryDate` timestamp,
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`address` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `exporters_id` PRIMARY KEY(`id`),
	CONSTRAINT `exporters_registrationNumber_unique` UNIQUE(`registrationNumber`)
);
--> statement-breakpoint
CREATE TABLE `iotSensors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sensorId` varchar(100) NOT NULL,
	`millId` int,
	`shipmentId` int,
	`sensorType` enum('temperature','humidity','tank_level','acidity','peroxide','other') NOT NULL,
	`currentValue` decimal(10,3),
	`unit` varchar(50),
	`status` enum('online','offline','error','maintenance') NOT NULL DEFAULT 'online',
	`lastReading` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `iotSensors_id` PRIMARY KEY(`id`),
	CONSTRAINT `iotSensors_sensorId_unique` UNIQUE(`sensorId`)
);
--> statement-breakpoint
CREATE TABLE `labResults` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`testDate` timestamp NOT NULL DEFAULT (now()),
	`freeAcidity` decimal(5,3),
	`peroxideValue` decimal(5,2),
	`uvAbsorptionK232` decimal(5,3),
	`uvAbsorptionK270` decimal(5,3),
	`deltaK` decimal(5,3),
	`fattyAcidProfile` json,
	`sensorySummary` text,
	`gradeClassification` enum('Extra_Virgin','Virgin','Refined','Lampante','pending') NOT NULL DEFAULT 'pending',
	`passStatus` enum('pass','fail','pending','retest_required') NOT NULL DEFAULT 'pending',
	`failureReason` text,
	`labTechnicianId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `labResults_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `logistics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`transportRoute` text,
	`carrierName` varchar(255),
	`vesselName` varchar(255),
	`containerNumber` varchar(50),
	`departureDate` timestamp,
	`estimatedArrivalDate` timestamp,
	`actualArrivalDate` timestamp,
	`currentLocation` varchar(255),
	`status` enum('scheduled','in_transit','at_port','delivered','delayed','alert') NOT NULL DEFAULT 'scheduled',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `logistics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(255) NOT NULL,
	`governorate` varchar(100),
	`onhCertificationNumber` varchar(100) NOT NULL,
	`onhCertificationStatus` enum('active','pending','expired','suspended') NOT NULL DEFAULT 'active',
	`seasonalCapacityTonnes` decimal(10,2),
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`iotSensorIds` json DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mills_id` PRIMARY KEY(`id`),
	CONSTRAINT `mills_onhCertificationNumber_unique` UNIQUE(`onhCertificationNumber`)
);
--> statement-breakpoint
CREATE TABLE `quotaTracking` (
	`id` int AUTO_INCREMENT NOT NULL,
	`season` varchar(20) NOT NULL,
	`dutyFreeLimitTonnes` decimal(10,2) NOT NULL DEFAULT '56700',
	`usedTonnes` decimal(10,2) NOT NULL DEFAULT '0',
	`remainingTonnes` decimal(10,2),
	`percentageUsed` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `quotaTracking_id` PRIMARY KEY(`id`),
	CONSTRAINT `quotaTracking_season_unique` UNIQUE(`season`)
);
--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentNumber` varchar(50) NOT NULL,
	`millId` int NOT NULL,
	`exporterId` int NOT NULL,
	`volumeTonnes` decimal(10,2) NOT NULL,
	`harvestDate` timestamp NOT NULL,
	`extractionDate` timestamp,
	`status` enum('draft','harvest_certified','in_production','testing','compliance_review','ready_for_shipment','in_transit','port_delivery','completed','failed') NOT NULL DEFAULT 'draft',
	`destinationPort` varchar(100) NOT NULL DEFAULT 'Port of Rades',
	`expectedDeliveryDate` timestamp,
	`actualDeliveryDate` timestamp,
	`dutyFreeQuotaUsed` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shipments_id` PRIMARY KEY(`id`),
	CONSTRAINT `shipments_shipmentNumber_unique` UNIQUE(`shipmentNumber`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','exporter','lab_technician','logistics') NOT NULL DEFAULT 'user';