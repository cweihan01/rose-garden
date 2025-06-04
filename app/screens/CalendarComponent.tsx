import { useHeaderHeight } from '@react-navigation/elements';
import JournalCalendar from 'components/JournalCalendar';
import CreateEntryButton from 'components/iconButtons/CreateEntryButton';
import GardenButton from 'components/iconButtons/GardenButton';
import ProfileButton from 'components/iconButtons/ProfileButton';
import { getJournalEntriesWithTagsByMonth, JournalEntryWithTags } from 'db/api';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import CalendarJournalEntriesList from '../../components/CalendarJournalEntriesList';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CalendarComponent = () => {
  const [entries, setEntries] = useState<JournalEntryWithTags[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth() + 1);

  // Load all entries for the current month
  useEffect(() => {
    (async () => {
      const rows = await getJournalEntriesWithTagsByMonth(currentMonth, currentYear);
      rows.sort((a, b) => (a.entry.date < b.entry.date ? 1 : -1));
      setEntries(rows);
    })();
  }, [currentMonth, currentYear]);

  const headerHeight = useHeaderHeight();

  // Build a lookup of dates that have entries
  const datesOfEntries = new Set(
    entries.map((e) => new Date(e.entry.date).toLocaleDateString('sv-SE'))
  );
  const insets = useSafeAreaInsets();
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex flex-row justify-end">
              <ProfileButton />
              <GardenButton />
            </View>
          ),
        }}
      />
      <View className="relative size-full">
        <View className="h-full w-full bg-background px-8" style={{ paddingTop: headerHeight }}>
          <JournalCalendar
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            setCurrentYear={setCurrentYear}
            setCurrentMonth={setCurrentMonth}
            entryDates={datesOfEntries}
          />

          <View style={{ flex: 1 }}>
            <CalendarJournalEntriesList entries={entries} selectedDate={selectedDate} />
          </View>
        </View>
        <View style={{ marginTop: insets.top }}>
          <CreateEntryButton />
        </View>
      </View>
    </>
  );
};

export default CalendarComponent;
