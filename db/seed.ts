import { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { seed, reset } from 'drizzle-seed';
import * as schema from '../db/schema';

export default async function runSeed(db: ExpoSQLiteDatabase) {
  // Clear all tables
  console.log('Resetting database');
  await reset(db, schema);

  console.log('Seeding database');
  await seed(db, schema, {
    seed: 12345,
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
      // Start with one flower
      flowerTable: {
        count: 1,
        columns: {
          name: f.valuesFromArray({ values: ['rose'] }),
          unlocked: f.default({ defaultValue: 1 }),
          unlockedDate: f.date({ minDate: '2025-4-1', maxDate: '2025-4-31' }),
          bud: f.valuesFromArray({ values: ['assets/rose1.png'] }),
          blossom: f.valuesFromArray({ values: ['assets/rose2.png'] }),
        },
      },
      // Random garden state
      plantedFlowerTable: {
        count: 10,
        columns: {
          // Random x from 0–360, y from 100–600
          x: f.number({ minValue: 0, maxValue: 360 }),
          y: f.number({ minValue: 100, maxValue: 600 }),
          datePlanted: f.date({ minDate: '2025-5-1', maxDate: '2025-5-31' }),
          status: f.valuesFromArray({ values: ['rose', 'bud', 'thorn'] }),
        },
      },
    }))
    .catch((e) => {
      console.error('Error seeding database:', e);
    });
  console.log('Database seeding succeeded');
}
