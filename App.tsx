import './global.css'; // ← make sure this path matches where you created it
import { addUser, getUser } from 'db/api';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { userTable } from './db/schema';
import migrations from './drizzle/migrations';

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function App() {
  const { success, error } = useMigrations(db, migrations);
  const [items, setItems] = useState<(typeof userTable.$inferSelect)[] | null>(null);

  useEffect(() => {
    if (!success) return;

    (async () => {
      await db.delete(userTable);

      const newUser = {
        name: 'Jason',
        age: 21,
        email: 'jason@example.com',
      };
      await addUser(newUser);

      const users = [await getUser()];
      setItems(users);
    })();
  }, [success]);

  if (error) {
    return (
      <View>
        <Text>Migration error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View>
        <Text>Migration is in progress...</Text>
      </View>
    );
  }

  if (items === null || items.length === 0) {
    return (
      <View>
        <Text>Empty</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="mb-4 text-3xl font-bold">this finally works</Text>
      <View className="space-y-2">
        {items.map((item) => (
          <Text className="text-lg font-bold text-black" key={item.id}>
            {item.email}
            {item.id}
          </Text>
        ))}
      </View>
    </View>
  );
}
