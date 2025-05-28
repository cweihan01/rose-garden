import { addFlower } from 'db/api';
import { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { seed, reset } from 'drizzle-seed';

import * as schema from '../db/schema';

export default async function runSeed(db: ExpoSQLiteDatabase) {
  // Clear all tables
  console.log('Resetting database');
  await reset(db, schema);

  console.log('Seeding database');
  await addFlower({
    name: 'iris',
    unlocked: 1,
    unlockedDate: '2025-05-01',
    bud: 'iris.svg',
    blossom: 'iris.svg',
  });
  await addFlower({
    name: 'tulip',
    unlocked: 1,
    unlockedDate: '2025-05-01',
    bud: 'tulip.svg',
    blossom: 'tulip.svg',
  });
  await addFlower({
    name: 'lily',
    unlocked: 1,
    unlockedDate: '2025-05-01',
    bud: 'tulip.svg',
    blossom: 'tulip.svg',
  });
  await addFlower({
    name: 'lily_of_the_valley',
    unlocked: 1,
    unlockedDate: '2025-05-01',
    bud: 'tulip.svg',
    blossom: 'tulip.svg',
  });
  await seed(db, schema, {
    seed: 123412,
    count: 5,
  })
    .refine((f) => ({
      // Single user
      userTable: {
        count: 1,
        columns: {
          age: f.int({ minValue: 10, maxValue: 100 }),
          createdOn: f.date({ minDate: '2025-1-1', maxDate: '2025-3-31' }),
          updatedAt: f.date({ minDate: '2025-5-1', maxDate: '2025-5-31' }),
        },
      },
      // Random journal entries
      journalEntryTable: {
        columns: {
          date: f.date({ minDate: '2025-5-1', maxDate: '2025-5-31' }),
          updatedAt: f.date({ minDate: '2025-5-1', maxDate: '2025-5-31' }),
          title: f.loremIpsum({ sentencesCount: 1 }),
          rose: f.loremIpsum({ sentencesCount: 2 }),
          bud: f.loremIpsum({ sentencesCount: 2 }),
          thorn: f.loremIpsum({ sentencesCount: 2 }),
        },
      },
      // List of built-in tags
      tagTable: {
        count: 5,
        columns: {
          name: f.valuesFromArray({
            values: ['Homework', 'Social', 'Family', 'Friends', 'Others'],
            isUnique: true,
          }),
          bgcolor: f.valuesFromArray({ values: ['#ffffff', '#00ffff', '#00ff00'] }),
        },
      },
      // Random garden state
      plantedFlowerTable: {
        count: 10,
        columns: {
          // Random x from 0–360, y from 100–600
          flowerName: f.valuesFromArray({
            values: ['iris', 'tulip', 'lily', 'lily_of_the_valley'],
          }),
          x: f.number({ minValue: 20, maxValue: 340 }),
          y: f.number({ minValue: 150, maxValue: 700 }),
          datePlanted: f.date({ minDate: '2025-5-1', maxDate: '2025-5-31' }),
          status: f.valuesFromArray({ values: ['seed', 'bud', 'blossom'] }),
        },
      },
    }))
    .catch((e) => {
      console.error('Error seeding database:', e);
    });

  console.log('Database seeding succeeded');
}
