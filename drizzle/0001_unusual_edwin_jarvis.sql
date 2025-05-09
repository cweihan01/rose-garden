CREATE TABLE `flower` (
	`name` text PRIMARY KEY NOT NULL,
	`unlocked` integer,
	`unlockedDate` text,
	`status` text,
	`bud` text,
	`blossom` text
);
--> statement-breakpoint
CREATE TABLE `freeform` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`data` text
);
--> statement-breakpoint
CREATE TABLE `journal_entry` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`updatedAt` text NOT NULL,
	`title` text NOT NULL,
	`rose` text,
	`bud` text,
	`thorn` text,
	`freeformId` integer,
	`flower` text,
	`tags` text,
	FOREIGN KEY (`freeformId`) REFERENCES `freeform`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`flower`) REFERENCES `flower`(`name`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `planted_flowers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`datePlanted` text NOT NULL,
	`flowerName` text NOT NULL,
	`x` integer NOT NULL,
	`y` integer NOT NULL,
	FOREIGN KEY (`flowerName`) REFERENCES `flower`(`name`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`setting` text PRIMARY KEY NOT NULL,
	`value` text
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`name` text PRIMARY KEY NOT NULL,
	`bgcolor` text
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users_table` (
	`id` text PRIMARY KEY DEFAULT '126f882f-4ec4-439e-8238-c02c2bef9af1' NOT NULL,
	`name` text NOT NULL,
	`age` integer NOT NULL,
	`email` text NOT NULL,
	`profilePic` text,
	`createdOn` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users_table`("id", "name", "age", "email", "profilePic", "createdOn", "updatedAt") SELECT "id", "name", "age", "email", "profilePic", "createdOn", "updatedAt" FROM `users_table`;--> statement-breakpoint
DROP TABLE `users_table`;--> statement-breakpoint
ALTER TABLE `__new_users_table` RENAME TO `users_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `users_table_email_unique` ON `users_table` (`email`);