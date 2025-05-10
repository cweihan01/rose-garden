import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity } from 'react-native';

// Import screens
//import HomeScreen from '../screens/HomeScreen';
//import JournalListScreen from '../screens/JournalListScreen';
//import JournalEntryScreen from '../screens/JournalEntryScreen';
import JournalDrawScreen from '../app/screens/JournalDrawScreen';

// Define navigation types
export type RootStackParamList = {
  Home: undefined;
  JournalList: undefined;
  JournalEntry: { entryId: string };
  JournalDraw: { entryId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Temporary Home Screen with button to navigate to drawing screen
const TempHomeScreen = ({ navigation }: any) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text style={{ fontSize: 24, marginBottom: 20 }}>Rose Garden Home</Text>
    <TouchableOpacity 
      style={{ padding: 12, backgroundColor: '#3B82F6', borderRadius: 8 }}
      onPress={() => navigation.navigate('JournalDraw', { entryId: `entry_${Date.now()}` })}
    >
      <Text style={{ color: 'white', fontWeight: 'bold' }}>Test Drawing Screen</Text>
    </TouchableOpacity>
  </View>
);

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {/* Add the temporary home screen */}
        <Stack.Screen name="Home" component={TempHomeScreen} />
        <Stack.Screen name="JournalDraw" component={JournalDrawScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;