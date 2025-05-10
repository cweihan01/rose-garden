// import './global.css';      // ← make sure this path matches where you created it
<<<<<<< HEAD
// import { Text, View } from 'react-native'; import * as SQLite from 'expo-sqlite';
=======
// import { Text, View } from 'react-native';import * as SQLite from 'expo-sqlite';
>>>>>>> main
// import { useEffect, useState } from 'react';
// import { drizzle } from 'drizzle-orm/expo-sqlite';
// import { usersTable } from './db/schema';
// import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
// import migrations from './drizzle/migrations';

<<<<<<< HEAD
// // pages
// import CalendarComponent from './app/screens/CalendarComponent';
// import JournalEntry from './app/screens/JournalEntry';
// import LandingScreen from './app/screens/LandingScreen';
// import RoseBudThorn from './app/screens/RoseBudThorn';

// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { NavigationContainer } from '@react-navigation/native';

// const expo = SQLite.openDatabaseSync('db.db');
// const Stack = createNativeStackNavigator();

// const db = drizzle(expo);

// export default function App() {
//   const { success, error } = useMigrations(db, migrations);
//   const [items, setItems] = useState<typeof usersTable.$inferSelect[] | null>(null);

//   useEffect(() => {
//     if (!success) return;

//     (async () => {
//       await db.delete(usersTable);

//       await db.insert(usersTable).values([
//         {
//           name: 'John',
//           age: 30,
//           email: 'john@example.com',
//         },
//         {
//           name: 'Jason',
//           age: 21,
//           email: 'abc'
//         }
//       ]);

//       const users = await db.select().from(usersTable);
//       setItems(users);
//     })();
//   }, [success]);

//   if (error) {
//     return (
//       <View>
//         <Text>Migration error: {error.message}</Text>