import { addFlower, getFlowers } from 'db/api';
import { flowerTable, plantedFlowerTable } from 'db/schema';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';

const expo = SQLite.openDatabaseSync('db.db');
const db = drizzle(expo);

export async function seedFlowerTable() {
  console.log('seeding flower table');
  const flowers = [{ name: 'rose', bud: 'assets/rose1.png', blossom: 'assets/rose2.png' }];
  const existing = await getFlowers();
  console.log('seeding flower table done');
  if (existing.length === 0) {
    await addFlower(flowers[0]);
  }
}

export async function seedPlantedFlowerTable() {
  console.log('seeding planted flower table');
  const garden = [
    { flowerName: 'rose', x: 5, y: 10 },
    { flowerName: 'rose', x: 8, y: 15 },
  ];
  const existing = await db.select().from(plantedFlowerTable).limit(1);
  if (existing.length === 0) {
    await db.insert(plantedFlowerTable).values(garden);
  }
  console.log('seeding planted flower table done');
}
