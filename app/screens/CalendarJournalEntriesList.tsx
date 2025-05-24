import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ViewToken, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { getJournalEntries, getJournalEntriesByMonth, JournalEntryRow } from 'db/api';
import CalendarJournalEntryCard from './CalendarJournalEntryCard';

type Props = {
  selectedDate: string | null;
  year: number;
  month: number;
};

export default function CalendarJournalEntriesList({ selectedDate, year, month }: Props) {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const listRef = useRef<FlatList<JournalEntryRow>>(null);

  // Load all entries
  useEffect(() => {
    (async () => {
      const rows = await getJournalEntriesByMonth(month, year);
      rows.sort((a, b) => (a.date < b.date ? 1 : -1));
      setEntries(rows);
    })();
  }, [month, year]);

  // Scroll to selected date on change
  useEffect(() => {
    if (!selectedDate || !entries.length) return;

    const idx = entries.findIndex((e) => e.date === selectedDate);
    if (idx >= 0) {
      listRef.current?.scrollToIndex({ index: idx, animated: true });
    }
  }, [selectedDate, entries]);

  // When viewable items change, pick the first as active
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length) {
      setActiveIndex(viewableItems[0].index ?? 0);
    }
  }).current;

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
      keyExtractor={(e) => e.id.toString()}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={{ viewAreaCoveragePercentThreshold: 75 }}
      contentContainerStyle={{ paddingBottom: 4 }}
      renderItem={({ item, index }) => {
        // Increase size of card in view slightly
        const scale = index === activeIndex ? 1 : 0.95;
        return (
          <View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/screens/JournalEntry',
                  params: { date: item.date },
                })
              }>
              <Animated.View style={{ transform: [{ scaleX: scale }] }}>
                <CalendarJournalEntryCard entry={item} />
              </Animated.View>
            </TouchableOpacity>
          </View>
        );
      }}
    />
  );
}
