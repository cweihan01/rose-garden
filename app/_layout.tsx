import 'global.css';      // ← make sure this path matches where you created it
import { Text, View } from 'react-native';import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { usersTable } from 'db/schema';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from 'drizzle/migrations';
import { Stack } from 'expo-router';
import * as Font from 'expo-font';

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function App() {

    const { success, error } = useMigrations(db, migrations);
    const [items, setItems] = useState<typeof usersTable.$inferSelect[] | null>(null);
    const [showNavigator, setShowNavigator] = useState(true);

    // Font loading state
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      'Fredoka': require('../assets/Fredoka/static/Fredoka-Regular.ttf'), // Adjust path if needed
    }).then(() => setFontsLoaded(true));
  }, []);

  if (!fontsLoaded) {
    return null; // Or a loading spinner
  }


  return (
    <Stack 
      screenOptions={{
          headerShown: false, 
        }}
    />
  )

}