PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_planted_flowers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`datePlanted` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`flowerName` text NOT NULL,
	`status` text DEFAULT 'seed' NOT NULL,
	`journalEntry` integer,
	`x` integer NOT NULL,
	`y` integer NOT NULL,
	FOREIGN KEY (`flowerName`) REFERENCES `flowers`(`name`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`journalEntry`) REFERENCES `journal_entries`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_planted_flowers`("id", "datePlanted", "flowerName", "status", "journalEntry", "x", "y") SELECT "id", "datePlanted", "flowerName", "status", "journalEntry", "x", "y" FROM `planted_flowers`;--> statement-breakpoint
DROP TABLE `planted_flowers`;--> statement-breakpoint
ALTER TABLE `__new_planted_flowers` RENAME TO `planted_flowers`;--> statement-breakpoint
PRAGMA foreign_keys=ON;