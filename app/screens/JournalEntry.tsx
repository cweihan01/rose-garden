import { getJournalEntryById } from 'db/api';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';

type JournalData = {
  rose: string | null;
  bud: string | null;
  thorn: string | null;
  title: string | null;
};

const Summary = () => {
  const { id, date } = useLocalSearchParams();
  // const router = useRouter();

  const journalEntryId = id ? parseInt(id as string, 10) : -1;

  const [journalData, setJournalData] = useState<JournalData>({
    rose: '',
    bud: '',
    thorn: '',
    title: '',
  });

  /** When 'Go Next' clicked, save entry */
  useEffect(() => {
    fetchJournalEntry();
  }, [journalEntryId]);

  const fetchJournalEntry = async () => {
    try {
      const entry = await getJournalEntryById(journalEntryId);
      setJournalData({
        rose: entry?.rose || 'No rose provided',
        bud: entry?.bud || 'No bud provided',
        thorn: entry?.thorn || 'No thorn provided',
        title: entry?.title || 'Journal Entry Summary',
      });
    } catch (error) {
      console.error('Error fetching journal entry:', error);
      // Handle error appropriately, e.g., show an alert or message to the user
      setJournalData({
        rose: 'Error fetching rose',
        bud: 'Error fetching bud',
        thorn: 'Error fetching thorn',
        title: 'Error fetching journal entry',
      });
    }
  };

  const roseImage = require('assets/rose-write-icon.png');
  const budImage = require('assets/bud-write-icon.png');
  const thornImage = require('assets/thorn-write-icon.png');

  const renderEntry = (value?: string | null, image?: any) => {
    if (!value) return null;

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginVertical: 10,
          marginHorizontal: 30,
        }}>
        {/* Circular image container */}
        <View
          style={{
            width: 105,
            height: 105,
            borderRadius: 65,
            borderWidth: 2,
            borderColor: '#CDA68C',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#fff',
          }}>
          <Image
            source={image}
            style={{
              width: 90,
              height: 90,
              borderRadius: 50,
              resizeMode: 'contain',
            }}
          />
        </View>

        {/* Text box */}
        <View
          style={{
            flex: 1,
            backgroundColor: 'white',
            borderWidth: 2,
            borderColor: '#CDA68C',
            borderRadius: 16,
            padding: 16,
            marginLeft: 16,
          }}>
          <Text style={{ fontSize: 16, color: '#471718', fontFamily: 'Fredoka' }}>{value}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', paddingTop: 60, backgroundColor: '#FFFCED' }}>
      <Text
        style={{
          marginTop: 40,
          fontSize: 28,
          fontWeight: '600',
          color: '#471718',
          marginBottom: 20,
          fontFamily: 'Fredoka',
        }}>
        {journalData.title}
      </Text>

      {renderEntry(journalData.rose, roseImage)}
      {renderEntry(journalData.bud, budImage)}
      {renderEntry(journalData.thorn, thornImage)}

      {/* <TouchableOpacity
        className="rounded-full bg-[#749a60] px-5 py-3"
        onPress={() => router.push('/screens/JournalDrawScreen')}>
        <Text className="text-lg text-white">Go to Drawing Canvas</Text>
      </TouchableOpacity> */}
    </View>
  );
};

export default Summary;
