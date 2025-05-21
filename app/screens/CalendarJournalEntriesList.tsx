import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getJournalEntries, JournalEntryRow } from 'db/api';
import CalendarJournalEntryCard from './CalendarJournalEntryCard';

type Props = {
  date: string | null;
};

export default function CalendarJournalEntriesList({ date }: Props) {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);

  useEffect(() => {
    (async () => {
      const rows = await getJournalEntries(date ?? undefined);
      setEntries(rows);
    })();
  }, [date]);

  if (entries.length === 0) {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ textAlign: 'center' }}>No entries found {date && `for ${date}`}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ padding: 5 }}>
      {entries.map((entry) => (
        <TouchableOpacity
          key={entry.id}
          onPress={() =>
            router.push({
              pathname: '/screens/JournalEntry',
              params: { date: entry.date },
            })
          }>
          <CalendarJournalEntryCard
            entry={entry}
          />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
