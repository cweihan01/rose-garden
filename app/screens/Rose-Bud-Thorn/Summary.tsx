import { View, Text, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import usePathStore from '../PathStore';
import { updateRoseBudThorn, logJournalEntry } from 'db/api';

const Summary = () => {
  const router = useRouter();

  const [currentReflectionText, setCurrentReflectionText] = useState('');
  const currentReflectionType = 'rose'; // or 'bud' or 'thorn', depending on flow
  const journalEntryId = 1; // fetched or created earlier

  const goNext = async () => {

    try {
      await updateRoseBudThorn( {
        rose: journalData.rose,
        bud: journalData.bud,
        thorn: journalData.thorn,
      });

      await logJournalEntry(journalEntryId);

      // Continue to next step after saving
      router.push('../CalendarComponent'); // or whatever your goNext logic is
    } catch (e) {
      console.error('Failed to update journal:', e);
      // Optionally show an error UI
    }
  };

  const roseImage = require('assets/rose-write-icon.png');
  const budImage = require('assets/bud-write-icon.png');
  const thornImage = require('assets/thorn-write-icon.png');
  const { journalData } = usePathStore();

  const renderEntry = (value?: string, image?: any) => {
    if (!value) return null;

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginVertical: 10,
          marginHorizontal: 30,
        }}
      >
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
          }}
        >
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
          }}
        >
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
          fontWeight: 'bold',
          color: 'black',
          marginBottom: 20,
          fontFamily: 'Fredoka',
        }}
      >
        Summary
      </Text>

      {renderEntry(journalData.rose, roseImage)}
      {renderEntry(journalData.bud, budImage)}
      {renderEntry(journalData.thorn, thornImage)}

      <TouchableOpacity
        onPress={goNext}
        style={{
          marginTop: 40,
          width: 120,
          backgroundColor: '#FFEFBD',
          paddingVertical: 14,
          borderWidth: 2,
          borderColor: '#CDA68C',
          borderRadius: 20,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontWeight: 'bold', color: '#471718' }}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Summary;
