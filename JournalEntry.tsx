import { View, Text, Button, SafeAreaView } from 'react-native';
import React from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';
import './global.css';      // ← make sure this path matches where you created it


const JournalEntry = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { date } = route.params as { date: string };

  return (

    <SafeAreaView className="flex-1 items-center m-[10] justify-center bg-[#F9E9D7]">
    {/* <View className="flex-1 justify-center my-10 items-center bg-[#F9E9D7] px-4"> */}
      <Button title="← Back" onPress={() => navigation.goBack()} />
      <Text className="text-xl font-bold mb-4">Title of Journal Entry</Text>
      <Text className="text-lg">{date}</Text>
      <Text className="text-lg">Tags here</Text>
      <View className="m-10">
        <Text className="text-lg">Body text here: Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</Text>
      </View>
      
      {/* Add a text input or journal UI here */}
    </SafeAreaView>
  );
};

export default JournalEntry;