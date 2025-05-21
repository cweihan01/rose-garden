import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import usePathStore from '../PathStore';

const Summary = () => {
  const router = useRouter();
  const goNext = () => {
    router.push('../CalendarComponent');
  };

  const { journalData } = usePathStore();

  const renderEntry = (label: string, value?: string) => {
    if (!value) return null;
    return (
      <View
        style={{
          backgroundColor: '#FFF2E3',
          borderWidth: 2,
          borderColor: '#CDA68C',
          borderRadius: 16,
          padding: 16,
          marginVertical: 10,
          width: '90%',
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 4,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 6,
            color: '#471718',
          }}
        >
          {label}
        </Text>
        <Text style={{ fontSize: 16, color: '#471718' }}>{value}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', paddingTop: 60, backgroundColor: '#FFFCED' }}>
      <Text
        style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: '#CDA68C',
          marginBottom: 20,
        }}
      >
        Your Summary
      </Text>

      {renderEntry('🌹 Rose', journalData.rose)}
      {renderEntry('🌱 Bud', journalData.bud)}
      {renderEntry('🌵 Thorn', journalData.thorn)}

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
