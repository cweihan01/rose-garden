import db from 'db/api';
import {
  userTable,
  tagTable,
  freeformTable,
  flowerTable,
  journalEntryTable,
  plantedFlowerTable,
  journalEntryTagsTable,
} from 'db/schema';
import React, { useState } from 'react';
import { ScrollView, View, Text, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type AnyRow = Record<string, any>;

export default function DatabaseViewScreen() {
  const [rows, setRows] = useState<AnyRow[] | null>(null);
  const [tableName, setTableName] = useState<string>('');

  // Load data for a given table, bypassing API
  const loadTable = async (tbl: any, name: string) => {
    const data = await db.select().from(tbl);
    setRows(data);
    setTableName(name);
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <ScrollView className="bg-white p-4">
        <Text className="mb-4 text-2xl font-bold">Database View Screen</Text>

        <View className="mb-6 space-y-2">
          <Button title="Show Users" onPress={() => loadTable(userTable, 'users')} />
          <Button title="Show Tags" onPress={() => loadTable(tagTable, 'tags')} />
          <Button title="Show Freeforms" onPress={() => loadTable(freeformTable, 'freeforms')} />
          <Button title="Show Flowers" onPress={() => loadTable(flowerTable, 'flowers')} />
          <Button
            title="Show Journal Entries"
            onPress={() => loadTable(journalEntryTable, 'journal_entries')}
          />
          <Button
            title="Show Entry Tags"
            onPress={() => loadTable(journalEntryTagsTable, 'journal_entry_tags')}
          />
          <Button
            title="Show Planted Flowers"
            onPress={() => loadTable(plantedFlowerTable, 'planted_flowers')}
          />
        </View>

        {rows && (
          <>
            <Text className="mb-2 text-xl font-bold">Table: {tableName}</Text>
            {rows.length === 0 ? (
              <Text className="italic">No rows</Text>
            ) : (
              rows.map((row, i) => (
                <View key={i} className="mb-2 rounded border border-gray-300 bg-gray-50 p-2">
                  {Object.entries(row).map(([k, v]) => (
                    <Text key={k} className="font-mono">
                      {k}: {JSON.stringify(v)}
                    </Text>
                  ))}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
