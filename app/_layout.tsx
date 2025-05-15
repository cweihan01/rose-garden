import 'global.css'; // ← make sure this path matches where you created it
import { Text, View } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { userTable } from 'db/schema';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from 'drizzle/migrations';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { seedFlowerTable, seedPlantedFlowerTable } from 'db/seed';

const expo = SQLite.openDatabaseSync('rosegarden.db');

const db = drizzle(expo);

export default function App() {
  const { success, error } = useMigrations(db, migrations);
  const [items, setItems] = useState<(typeof userTable.$inferSelect)[] | null>(null);
  const [showNavigator, setShowNavigator] = useState(true);

  useEffect(() => {
    seedFlowerTable();
    seedPlantedFlowerTable();
  }, []);

  return (
    <GestureHandlerRootView>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </GestureHandlerRootView>
  );
}
