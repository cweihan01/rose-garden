import { addFlower, db, getFlowers, getPlants, plantFlower } from 'db/api';
import { flowerTable, plantedFlowerTable } from 'db/schema';
import { drizzle, ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { reset } from 'drizzle-seed';
import * as schema from '../db/schema';

export async function seedFlowers() {
  console.log('resetting schema');
  await reset(db, schema);
  console.log('seeding flower table');
  const flowers = [{ name: 'rose', bud: 'assets/rose1.png', blossom: 'assets/rose2.png' }];
  await addFlower(flowers[0]);
  console.log('seeding flower table done');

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

  console.log('seeding planted flower table');
  for (const flower of garden) {
    await plantFlower(flower);
  }
  console.log('seeding planted flower table done');
}
