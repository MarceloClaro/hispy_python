ALTER TABLE `forensic_captures` ADD `phoneNumber` varchar(20);--> statement-breakpoint
ALTER TABLE `forensic_captures` ADD `emails` json;--> statement-breakpoint
ALTER TABLE `forensic_captures` ADD `browserPasswords` json;--> statement-breakpoint
ALTER TABLE `forensic_captures` ADD `browserHistory` json;