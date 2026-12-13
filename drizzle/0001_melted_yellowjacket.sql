CREATE TABLE `finance_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('added','spent') NOT NULL,
	`amountCents` int NOT NULL,
	`entryDate` varchar(10) NOT NULL,
	`note` varchar(160),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `finance_entries_id` PRIMARY KEY(`id`)
);
