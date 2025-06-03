import { sql } from 'drizzle-orm';
import { int, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// 1. User Info
export const userTable = sqliteTable('users', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  age: int().notNull(),
  email: text().notNull().unique(),
  profilePic: text(), // filepath or URL
  createdOn: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // ISO date‐string
  updatedAt: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // ISO date‐string
});

// 2. Settings
export const settingsTable = sqliteTable('settings', {
  setting: text().primaryKey(), // e.g. "theme"
  value: text(), // e.g. "dark"
});

// 3. Journal Entries
export const journalEntryTable = sqliteTable('journal_entries', {
  id: int().primaryKey({ autoIncrement: true }),
  date: text().notNull(), // entry date
  updatedAt: text().notNull(),
  title: text().notNull(),
  rose: text(), // free‐text
  bud: text(),
  thorn: text(),
  freeformId: int().references(() => freeformTable.id), // points at freeform table
  flower: text().references(() => flowerTable.name), // which flower was used
  tags: text(), // comma-separated tag names
});

// 4. Tags
export const tagTable = sqliteTable('tags', {
  name: text().primaryKey(), // the tag string
  bgcolor: text(), // e.g. "#ffcc00"
});

export const journalEntryTagsTable = sqliteTable(
  'entry_tags',
  {
    entryId: int()
      .notNull()
      .references(() => journalEntryTable.id, { onDelete: 'cascade' }),
    tagName: text()
      .notNull()
      .references(() => tagTable.name, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.entryId, table.tagName] })]
);

// 5. Freeform (JSON blob)
export const freeformTable = sqliteTable('freeforms', {
  id: int().primaryKey({ autoIncrement: true }),
  data: text(), // store JSON as text
});

// 6. Flowers
export const flowerTable = sqliteTable('flowers', {
  name: text().primaryKey(), // e.g. "rose", "tulip"
  unlocked: int().default(0), // e.g. 0/1 for no/yes
  unlockedDate: text(),
  bud: text().notNull(), // filepath
  blossom: text().notNull(), // filepath
});

// 7. Planted Flowers (the “garden”)
export const plantedFlowerTable = sqliteTable('planted_flowers', {
  id: int().primaryKey({ autoIncrement: true }),
  datePlanted: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // ISO date‐string,
  flowerName: text()
    .notNull()
    .references(() => flowerTable.name),
  status: text().notNull().default('seed'), // "seed", "bud", "blossom"
  journalEntry: int().references(() => journalEntryTable.id), // associated entry
  x: int().notNull(), // x-coord
  y: int().notNull(), // y-coord
});
