import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { JournalEntryRow } from 'db/api';

type Props = {
  entry: JournalEntryRow;
};

export default function CalendarJournalEntryCard({ entry }: Props) {
  // TEMP: convert tags string into an array of tags (1 tag for now)
  // Once tags schema change to reference tagsTable, remove this
  const tags = [entry.tags];

  return (
    <View style={styles.card}>
      {/* Header: title, date */}
      <View style={styles.header}>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.date}>{entry.date}</Text>
      </View>

      {/* Body */}
      <View style={styles.body}>
        {/* Tags */}
        <View style={styles.tagsRow}>
          {tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Body content (rose/bud/thorn) */}
        {entry.rose ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>🌹 Rose</Text>
            <Text style={styles.sectionText}>{entry.rose}</Text>
          </View>
        ) : null}
        {entry.bud ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>🌱 Bud</Text>
            <Text style={styles.sectionText}>{entry.bud}</Text>
          </View>
        ) : null}
        {entry.thorn ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>🗡️ Thorn</Text>
            <Text style={styles.sectionText}>{entry.thorn}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#DDD',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderColor: '#DDD',
  },
  title: {
    flex: 1,
    fontFamily: 'Fredoka',
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginRight: 8,
  },
  date: {
    fontFamily: 'Fredoka',
    fontSize: 12,
    color: '#555',
  },
  body: {
    padding: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#EFEFEF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 0,
  },
  tagText: {
    fontFamily: 'Fredoka',
    fontSize: 12,
    color: '#333',
  },
  section: {
    marginBottom: 4,
  },
  sectionLabel: {
    fontFamily: 'Fredoka',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
    color: '#333',
  },
  sectionText: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
});
