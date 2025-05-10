import { userTable } from 'db/schema';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';

const expo = SQLite.openDatabaseSync('db.db');
const db = drizzle(expo);

export type NewUser = typeof userTable.$inferInsert;
export type UserInfo = typeof userTable.$inferSelect;

export const addUser = async (user: NewUser) => {
  try {
    await db.insert(userTable).values([user]);
  } catch (error) {
    console.error('Error adding user:', error);
  }
};

export const getUser = async () => {
  const [u] = await db.select().from(userTable).limit(1);
  return u;
};
