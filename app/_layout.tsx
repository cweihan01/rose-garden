import 'global.css'; // ← make sure this path matches where you created it
import BackButton from 'components/iconButtons/BackButton';
import CalendarButton from 'components/iconButtons/CalendarButton';
import FakeCalendarButton from 'components/iconButtons/FakeCalendarButton';
import db from 'db/api';
import runSeed from 'db/seed';
import migrations from 'drizzle/migrations';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as Font from 'expo-font';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  const { success, error } = useMigrations(db, migrations);

  // Font loading state
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      Fredoka: require('../assets/Fredoka/Fredoka-VariableFont_wdth,wght.ttf'),
    }).then(() => setFontsLoaded(true));
  }, []);

  // Seed database once migrations applied
  useEffect(() => {
    if (success) runSeed(db);
  }, [success]);

  // Don't display anything if migrations fail
  if (error) {
    console.error('Error using migrations', error.stack);
    return (
      <View>
        <Text>Error using migrations: {error.message}</Text>
      </View>
    );
  }

  if (!fontsLoaded) {
    return null; // Or a loading spinner
  }

  return (
    <GestureHandlerRootView>
      <Stack
        screenOptions={({ route }) => ({
          title: '',
          headerTransparent: true,
          headerLeft: route.name === 'index' ? () => null : () => <BackButton />,
          headerRight:
            route.name === 'screens/GardenScreen'
              ? () => <CalendarButton />
              : () => <FakeCalendarButton />,
        })}
      />
    </GestureHandlerRootView>
  );
}
