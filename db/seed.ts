import { addFlower, getFlowers, getPlants, plantFlower } from 'db/api';
import { flowerTable, plantedFlowerTable } from 'db/schema';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { reset } from 'drizzle-seed';
import * as SQLite from 'expo-sqlite';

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
  const expo = SQLite.openDatabaseSync('rosegarden.db');
  const db = drizzle(expo);
  await reset(db, { plantedFlowerTable });
  const garden = [
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
    { flowerName: 'rose', x: Math.random() * 360, y: Math.random() * 500 + 100 },
  ];
  const existing = await getPlants();
  if (existing.length === 0) {
    console.log('seeding planted flower table');
    for (const flower of garden) {
      await plantFlower(flower);
    }
    console.log('seeding planted flower table done');
  }
}
