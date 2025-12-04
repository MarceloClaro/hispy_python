CREATE TABLE `investigations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('osint','ip_tracking','exif_analysis') NOT NULL,
	`target` varchar(512) NOT NULL,
	`data` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `investigations_id` PRIMARY KEY(`id`)
);
