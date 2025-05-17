import 'global.css'; // ← make sure this path matches where you created it
import { userTable } from 'db/schema';
import migrations from 'drizzle/migrations';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import * as Font from 'expo-font';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { seedFlowers } from 'db/seed';
import { db } from 'db/api';

export default function App() {
  const { success, error } = useMigrations(db, migrations);
  const [items, setItems] = useState<(typeof userTable.$inferSelect)[] | null>(null);
  const [showNavigator, setShowNavigator] = useState(true);

  // Font loading state
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      Fredoka: require('../assets/Fredoka/static/Fredoka-Regular.ttf'), // Adjust path if needed
    }).then(() => setFontsLoaded(true));
  }, []);

  useEffect(() => {
    if (success) {
      seedFlowers();
    }
  }, [success]);

  if (!fontsLoaded) {
    return null; // Or a loading spinner
  }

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
