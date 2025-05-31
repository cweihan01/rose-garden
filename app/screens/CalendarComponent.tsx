import { useHeaderHeight } from '@react-navigation/elements';
import JournalCalendar from 'components/JournalCalendar';
import GardenButton from 'components/iconButtons/GardenButton';
import ProfileButton from 'components/iconButtons/ProfileButton';
import { getJournalEntriesByMonth, JournalEntryRow } from 'db/api';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import CalendarJournalEntriesList from './CalendarJournalEntriesList';

const CalendarComponent = () => {
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth() + 1);
  const today = new Date().toISOString().split('T')[0];

  // Load all entries for the current month
  useEffect(() => {
    (async () => {
      const rows = await getJournalEntriesByMonth(currentMonth, currentYear);
      rows.sort((a, b) => (a.date < b.date ? 1 : -1));
      setEntries(rows);
    })();
  }, [currentMonth, currentYear]);

  const headerHeight = useHeaderHeight();

  // Build a lookup of dates that have entries
  const datesOfEntries = new Set(entries.map((e) => e.date));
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
      <View className="h-full w-full bg-background px-8" style={{ paddingTop: headerHeight }}>
        <JournalCalendar
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          today={today}
          setCurrentYear={setCurrentYear}
          setCurrentMonth={setCurrentMonth}
          entryDates={datesOfEntries}
        />

        <View style={{ flex: 1 }}>
          <CalendarJournalEntriesList entries={entries} selectedDate={selectedDate} />
        </View>
      </View>
    </>
  );
};

export default CalendarComponent;
