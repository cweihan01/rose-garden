CREATE TABLE `flowers` (
	`name` text PRIMARY KEY NOT NULL,
	`unlocked` integer DEFAULT 0,
	`unlockedDate` text,
	`bud` text NOT NULL,
	`blossom` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `freeforms` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`data` text
);
--> statement-breakpoint
CREATE TABLE `journal_entries` (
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
	FOREIGN KEY (`freeformId`) REFERENCES `freeforms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`flower`) REFERENCES `flowers`(`name`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `planted_flowers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`datePlanted` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`flowerName` text NOT NULL,
	`status` text DEFAULT 'bud' NOT NULL,
	`x` integer NOT NULL,
	`y` integer NOT NULL,
	FOREIGN KEY (`flowerName`) REFERENCES `flowers`(`name`) ON UPDATE no action ON DELETE no action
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
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`age` integer NOT NULL,
	`email` text NOT NULL,
	`profilePic` text,
	`createdOn` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updatedAt` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);