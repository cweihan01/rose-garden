import { eq, sql, between, desc } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';

import {
  userTable,
  tagTable,
  freeformTable,
  flowerTable,
  plantedFlowerTable,
  journalEntryTable,
  journalEntryTagsTable,
} from './schema';
import { tags } from 'react-native-svg/lib/typescript/xmlTags';

const expo = SQLite.openDatabaseSync('rose-garden.db');
const db = drizzle(expo);
export default db;

///////////////////////////////////////////////////////////////////////////////
// 1. User API
///////////////////////////////////////////////////////////////////////////////
export type NewUser = typeof userTable.$inferInsert;
export type UserInfo = typeof userTable.$inferSelect;

/** Add a new user with a dummy age. Password is not currently stored. */
export const addUser = async (name: string, email: string, password: string, age: number = 25) => {
  try {
    await db.insert(userTable).values({
      name,
      age,
      email,
    });
  } catch (error) {
    console.error('Error adding user:', error);
  }
};

/** Get the latest user added. There should only be one user in app (without seeding). */
export const getUser = async () => {
  const [u] = await db.select().from(userTable).orderBy(desc(userTable.id)).limit(1);
  return u;
};

///////////////////////////////////////////////////////////////////////////////
// 3. Journal Entry API (Rose, Bud, Thorn) API
///////////////////////////////////////////////////////////////////////////////
export type JournalEntryRow = typeof journalEntryTable.$inferSelect;
export type NewJournalEntry = typeof journalEntryTable.$inferInsert;

/** Get all journal entries. */
export const getJournalEntries = async (): Promise<JournalEntryRow[]> => {
  return db.select().from(journalEntryTable);
};

/** Get all journal entries for the current month and year. */
export const getJournalEntriesByMonth = async (
  month: number,
  year: number
): Promise<JournalEntryRow[]> => {
  // js months are 0-based
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0); // 0th day of next month = last day of this

  // toISOString returns 'YYYY-MM-DDTHH:mm:ss.sssZ', just grab the date part
  const start = startDate.toISOString().slice(0, 10); // 'YYYY-MM-DD'
  const end = endDate.toISOString().slice(0, 10);

  return db
    .select()
    .from(journalEntryTable)
    .where(sql`${journalEntryTable.date} BETWEEN ${start} AND ${end}`);
};

export type JournalEntryWithTags = {
  entry: JournalEntryRow;
  tags: { name: string; bgcolor: string | null }[];
};

export const getJournalEntriesWithTagsByMonth = async (
  month: number,
  year: number
): Promise<JournalEntryWithTags[]> => {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);
  const start = startDate.toISOString().slice(0, 10);
  const end = endDate.toISOString().slice(0, 10);

  // drizzle join: get all entries w/ tags in one go
  const rows = await db
    .select({
      entry: journalEntryTable,
      tagName: tagTable.name,
      tagBgcolor: tagTable.bgcolor,
    })
    .from(journalEntryTable)
    .leftJoin(journalEntryTagsTable, eq(journalEntryTable.id, journalEntryTagsTable.entryId))
    .leftJoin(tagTable, eq(journalEntryTagsTable.tagName, tagTable.name))
    .where(between(journalEntryTable.date, start, end));

  // group tags by entry
  const grouped = new Map<
    number,
    { entry: JournalEntryRow; tags: { name: string; bgcolor: string | null }[] }
  >();

  for (const row of rows) {
    const id = row.entry.id;
    if (!grouped.has(id)) grouped.set(id, { entry: row.entry, tags: [] });
    if (row.tagName) grouped.get(id)!.tags.push({ name: row.tagName, bgcolor: row.tagBgcolor });
  }

  return Array.from(grouped.values());
};

/** Add journal entry: requires rose, bud, and thorn. */
export const addJournalEntry = async (
  title: string,
  rose?: string,
  bud?: string,
  thorn?: string,
  tags?: string[]
): Promise<number> => {
  try {
    // Set dates
    const date = new Date().toISOString().split('T')[0];
    const updatedAt = new Date().toISOString();

    // Add this before inserting into journalEntryTagsTable
    for (const tag of tags || []) {
      await db
        .insert(tagTable)
        .values({ name: tag, bgcolor: '#F18C9A' }) // bgcolor can be null
        .onConflictDoNothing({ target: tagTable.name });
    }

    const result = await db
      .insert(journalEntryTable)
      .values({ rose, bud, thorn, updatedAt, date, title, tags: tags?.join(',') });

    if (result.changes === 0) throw new Error('journal entry not found');

    // add tags if provided
    if (tags && tags.length > 0) {
      const entryId = result.lastInsertRowId as number;
      const tagValues = tags.map((tag) => ({ entryId, tagName: tag }));
      await db.insert(journalEntryTagsTable).values(tagValues);
    }

    return result.lastInsertRowId;
  } catch (e) {
    console.error('Error updating journal entry:', e);
    return -1;
  }
};

/* For testing, outputs log from rose bud thorn journal entry in database */
export const logJournalEntry = async (id: number) => {
  try {
    const [entry] = await db
      .select()
      .from(journalEntryTable)
      .where(eq(journalEntryTable.id, id))
      .limit(1);

    console.log('Journal Entry:', entry);
    return entry;
  } catch (e) {
    console.error('Error fetching journal entry:', e);
    return null;
  }
};

export const getJournalEntryById = async (id: number): Promise<JournalEntryRow | null> => {
  const [entry] = await db
    .select()
    .from(journalEntryTable)
    .where(eq(journalEntryTable.id, id))
    .limit(1);
  return entry ?? null;
};

///////////////////////////////////////////////////////////////////////////////
// 4. Tags API
///////////////////////////////////////////////////////////////////////////////
export type NewTag = typeof tagTable.$inferInsert;
export type TagRow = typeof tagTable.$inferSelect;

/** Add a new tag. */
export const addTag = async (tag: NewTag): Promise<boolean> => {
  try {
    const result = await db
      .insert(tagTable)
      .values(tag)
      .onConflictDoNothing({ target: tagTable.name });

    if (result.changes === 0) return false;
    return true;
  } catch (error) {
    console.error('Error adding tag:', error);
    return false;
  }
};

/** Get all tags. */
export const getTags = async (): Promise<TagRow[]> => {
  return db.select().from(tagTable);
};

/** Delete a tag. */
export const deleteTag = async (name: string): Promise<boolean> => {
  try {
    const result = await db.delete(tagTable).where(eq(tagTable.name, name));

    if (result.changes === 0) throw new Error('tag not found');
    return true;
  } catch (error) {
    console.error('Error deleting tag:', error);
    return false;
  }
};

/** Clear tags table. */
export const clearAllTags = async (): Promise<boolean> => {
  try {
    await db.delete(tagTable);
    return true;
  } catch (error) {
    console.error('Error clearing tags table:', error);
    return false;
  }
};

///////////////////////////////////////////////////////////////////////////////
// 5. Freeform API
///////////////////////////////////////////////////////////////////////////////
export type NewFreeform = Omit<typeof freeformTable.$inferInsert, 'id'>;
export type FreeformRow = typeof freeformTable.$inferSelect;

/** Add a new freeform (drawing, image, etc.). */
export const addFreeform = async (data: NewFreeform): Promise<number | null> => {
  try {
    const result = await db.insert(freeformTable).values(data);
    return result.lastInsertRowId as number;
  } catch (e) {
    console.error('Error adding freeform:', e);
    return null;
  }
};

/** Get all freeforms. */
export const getFreeforms = async (): Promise<FreeformRow[]> => {
  return db.select().from(freeformTable);
};

/** Get a single freeform by id. */
export const getFreeformById = async (id: number): Promise<FreeformRow | null> => {
  const [f] = await db.select().from(freeformTable).where(eq(freeformTable.id, id)).limit(1);
  return f ?? null;
};

/** Delete a single freeform by id. */
export const deleteFreeform = async (id: number): Promise<boolean> => {
  try {
    const result = await db.delete(freeformTable).where(eq(freeformTable.id, id));
    if (result.changes === 0) throw new Error('freeform not found');
    return true;
  } catch (e) {
    console.error('Error deleting freeform:', e);
    return false;
  }
};

///////////////////////////////////////////////////////////////////////////////
// 6. Flowers API
///////////////////////////////////////////////////////////////////////////////
export type NewFlower = typeof flowerTable.$inferInsert;
export type FlowerRow = typeof flowerTable.$inferSelect;

/** Add a single flower. */
export const addFlower = async (flower: NewFlower): Promise<boolean> => {
  try {
    const result = await db
      .insert(flowerTable)
      .values(flower)
      .onConflictDoNothing({ target: flowerTable.name });

    if (result.changes === 0) throw new Error('flower already exists');
    return true;
  } catch (e) {
    console.error('Error adding flower:', e);
    return false;
  }
};

/** Get all flowers. */
export const getFlowers = async (): Promise<FlowerRow[]> => {
  return db.select().from(flowerTable);
};

/** Update a single flower by its name, inserting it if it does not exist. */
export const upsertFlower = async (flower: NewFlower): Promise<void> => {
  try {
    await db
      .insert(flowerTable)
      .values(flower)
      .onConflictDoUpdate({ target: flowerTable.name, set: flower });
  } catch (e) {
    console.error('Error upserting flower:', e);
  }
};

/**
 * Update the `unlocked` flag for a flower.
 * - If `unlocked = true`, sets `unlocked = 1` and updates `unlockedDate` to now.
 * - If `unlocked = false`, sets `unlocked = 0` and leaves `unlockedDate` unchanged.
 */
export const updateFlowerUnlocked = async (name: string, unlocked: boolean): Promise<boolean> => {
  try {
    const updates: { unlocked: number; unlockedDate?: string } = { unlocked: unlocked ? 1 : 0 };
    if (unlocked) updates.unlockedDate = new Date().toISOString();

    const result = await db.update(flowerTable).set(updates).where(eq(flowerTable.name, name));
    if (result.changes === 0) throw new Error('flower not found');
    return true;
  } catch (e) {
    console.error('Error updating flower:', e);
    return false;
  }
};

/** Update the `status` field for a planeted flower. */
export const updateFlowerStatus = async (id: number, status: string): Promise<boolean> => {
  try {
    const result = await db
      .update(plantedFlowerTable)
      .set({ status })
      .where(eq(plantedFlowerTable.id, id));
    if (result.changes === 0) throw new Error('flower not found');
    return true;
  } catch (e) {
    console.error('Error updating flower:', e);
    return false;
  }
};

/** Delete a single flower by name. */
export const deleteFlower = async (name: string): Promise<boolean> => {
  try {
    const result = await db.delete(flowerTable).where(eq(flowerTable.name, name));
    if (result.changes === 0) throw new Error('Flower not found');
    return true;
  } catch (e) {
    console.error('Error deleting flower:', e);
    return false;
  }
};

///////////////////////////////////////////////////////////////////////////////
// 7. Planted Flowers (Garden) API
///////////////////////////////////////////////////////////////////////////////
export type NewPlant = Omit<typeof plantedFlowerTable.$inferInsert, 'id'>;
export type PlantRow = typeof plantedFlowerTable.$inferSelect;

/** Create a new planted flower in the garden. */
export const plantFlower = async (plant: NewPlant): Promise<number | null> => {
  try {
    const result = await db.insert(plantedFlowerTable).values(plant);
    return result.lastInsertRowId as number;
  } catch (e) {
    console.error('Error adding planted flower:', e);
    return null;
  }
};

/** Fetch all planted flowers in the garden with flower information */
export const getPlants = async (): Promise<PlantRow[]> => {
  return db.select().from(plantedFlowerTable).orderBy(plantedFlowerTable.y, plantedFlowerTable.x);
};

/** Fetch one planted flower by ID */
export const getPlantById = async (id: number): Promise<PlantRow | null> => {
  const [p] = await db
    .select()
    .from(plantedFlowerTable)
    .where(eq(plantedFlowerTable.id, id))
    .limit(1);
  return p ?? null;
};

/** Update `datePlanted` of a planted flower in the garden to the current time. */
export const updatePlantedDate = async (id: number): Promise<boolean> => {
  try {
    const datePlanted = new Date().toISOString();
    const result = await db
      .update(plantedFlowerTable)
      .set({ datePlanted })
      .where(eq(plantedFlowerTable.id, id));

    if (result.changes === 0) throw new Error('flower not found');
    return true;
  } catch (e) {
    console.error('Error updating planted flower:', e);
    return false;
  }
};

/** Update the coordinates of a planted flower in the garden. */
export const updatePlantCoords = async (id: number, x: number, y: number): Promise<boolean> => {
  try {
    const result = await db
      .update(plantedFlowerTable)
      .set({ x, y })
      .where(eq(plantedFlowerTable.id, id));

    if (result.changes === 0) throw new Error('flower not found');
    return true;
  } catch (e) {
    console.error('Error updating planted flower:', e);
    return false;
  }
};

/** Delete a planted flower in the garden. */
export const deletePlant = async (id: number): Promise<boolean> => {
  try {
    const result = await db.delete(plantedFlowerTable).where(eq(plantedFlowerTable.id, id));

    if (result.changes === 0) throw new Error('flower not found');
    return true;
  } catch (e) {
    console.error('Error deleting planted flower:', e);
    return false;
  }
};
