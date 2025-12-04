CREATE TABLE `capture_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`targetName` varchar(255),
	`targetPhone` varchar(20),
	`isUsed` boolean DEFAULT false,
	`usedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `capture_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `capture_tokens_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `forensic_captures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tokenId` int NOT NULL,
	`userId` int NOT NULL,
	`deviceInfo` json,
	`ipAddress` varchar(45),
	`latitude` varchar(20),
	`longitude` varchar(20),
	`gpsAccuracy` varchar(20),
	`cameraImage` text,
	`contacts` json,
	`capturedAt` timestamp NOT NULL DEFAULT (now()),
	`consentGiven` boolean DEFAULT false,
	CONSTRAINT `forensic_captures_id` PRIMARY KEY(`id`)
);
