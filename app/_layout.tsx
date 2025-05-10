import 'global.css';      // ← make sure this path matches where you created it
import { Text, View } from 'react-native';import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { usersTable } from 'db/schema';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from 'drizzle/migrations';
import { Stack } from 'expo-router';

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function App() {

    const { success, error } = useMigrations(db, migrations);
    const [items, setItems] = useState<typeof usersTable.$inferSelect[] | null>(null);
    const [showNavigator, setShowNavigator] = useState(true);
  
  return (
    <Stack 
      screenOptions={{
          headerShown: false, // 👈 hides the top bar
        }}
    />
  )

}