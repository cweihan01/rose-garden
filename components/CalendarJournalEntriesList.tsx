import { JournalEntryRow, JournalEntryWithTags } from 'db/api';
import { useRouter } from 'expo-router';
import { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ViewToken } from 'react-native';

import CalendarJournalEntryCard from './CalendarJournalEntryCard';

type Props = {
  entries: JournalEntryWithTags[];
  selectedDate: string | null;
};
export default function CalendarJournalEntriesList({ entries, selectedDate }: Props) {
  const router = useRouter();

  const listRef = useRef<FlatList<JournalEntryWithTags>>(null);
  // Scroll to selected date on change
  useEffect(() => {
    if (!selectedDate || !entries.length) return;
    const idx = entries.findIndex((e) => e.entry.date === selectedDate);
    if (idx >= 0) {
      listRef.current?.scrollToIndex({ index: idx, animated: true });
    }
  }, [selectedDate, entries]);

  // View when no entries obtained from database
  if (!entries.length) {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ textAlign: 'center' }}>No journal entries for this month :-&#40;</Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={entries}
      keyExtractor={(e) => e.entry.id.toString()}
      viewabilityConfig={{ viewAreaCoveragePercentThreshold: 75 }}
      contentContainerStyle={{ paddingBottom: 4 }}
      ItemSeparatorComponent={() => <View className="h-4" />}
      renderItem={({ item, index }) => {
        return (
          <View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/screens/JournalEntry',
                  params: { date: item.entry.date },
                })
              }>
              <CalendarJournalEntryCard entry={item} />
            </TouchableOpacity>
          </View>
        );
      }}
    />
  );
}
