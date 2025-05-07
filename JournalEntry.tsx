import { View, Text, Button } from 'react-native';
import React from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';

const JournalEntry = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { date } = route.params as { date: string };

  return (
    <View className="flex-1 justify-center items-center bg-[#F9E9D7] px-4">
      <Button title="← Back" onPress={() => navigation.goBack()} />
      <Text className="text-xl font-bold mb-4">Journal Entry</Text>
      <Text className="text-lg">Selected Date: {date}</Text>
      {/* Add a text input or journal UI here */}
    </View>
  );
};

export default JournalEntry;