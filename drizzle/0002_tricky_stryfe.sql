CREATE TABLE `entry_tags` (
	`entryId` integer NOT NULL,
	`tagName` text NOT NULL,
	PRIMARY KEY(`entryId`, `tagName`),
	FOREIGN KEY (`entryId`) REFERENCES `journal_entries`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tagName`) REFERENCES `tags`(`name`) ON UPDATE no action ON DELETE cascade
);
