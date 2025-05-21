import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ViewToken, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { getJournalEntries, JournalEntryRow } from 'db/api';
import CalendarJournalEntryCard from './CalendarJournalEntryCard';

type Props = {
  date: string | null;
};

export default function CalendarJournalEntriesList({ date }: Props) {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const listRef = useRef<FlatList<JournalEntryRow>>(null);

  // Load all entries
  useEffect(() => {
    (async () => {
      const rows = await getJournalEntries();
      rows.sort((a, b) => (a.date < b.date ? 1 : -1));
      setEntries(rows);
    })();
  }, []);

  // Scroll to selected date on change
  useEffect(() => {
    if (!date || !entries.length) return;

    const idx = entries.findIndex((e) => e.date === date);
    if (idx >= 0) {
      listRef.current?.scrollToIndex({ index: idx, animated: true });
    }
  }, [date, entries]);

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
        <Text style={{ textAlign: 'center' }}>No journal entries.</Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={entries}
      keyExtractor={(e) => e.id.toString()}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={{ viewAreaCoveragePercentThreshold: 80 }}
      contentContainerStyle={{ paddingVertical: 10 }}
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
