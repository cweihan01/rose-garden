import { View, Text, Image } from 'react-native';
import React, { useState } from 'react';
import { Calendar } from 'react-native-calendars';
import { TouchableOpacity } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  JournalEntry: { date: string };
};

const CalendarComponent = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const today = new Date().toISOString().split('T')[0];

  // const navigation = useNavigation();



  // background rose images
  const markedDaysWithImages: Record<string, any> = {
    '2025-05-10': require('./assets/rose.png'),
    '2025-05-11': require('./assets/rose.png'),
    '2025-05-12': require('./assets/rose.png'),
    '2025-05-13': require('./assets/rose-bud.png'),
    '2025-05-01': require('./assets/rose.png'),
    '2025-05-21': require('./assets/rose-bud.png'),
    '2025-05-16': require('./assets/rose.png'),
    '2025-05-26': require('./assets/rose-bud.png'),
    '2025-05-30': require('./assets/rose-bud.png'),
  };

  return (
    <View className="flex-1 w-[100%] h-[100%] justify-center overflow-hidden bg-[#F9E9D7]">
      <Calendar
        style={{
          borderRadius: 16,
          margin: 20,
          padding: 10,
        }}
        theme={{
          calendarBackground: '#979E76',
          monthTextColor: '#ffffff',
          todayTextColor: '#ffffff',
          textSectionTitleColor: '#ffffff',
          dayTextColor: '#ffffff',
          arrowColor: '#ffffff',
          textDayFontSize: 20,
          textMonthFontSize: 24,
          textMonthFontWeight: 700,
          textDayHeaderFontSize: 14,
          textDayHeaderFontWeight: 600,
        }}

        onDayPress={(day) => {
          setSelectedDate(day.dateString);
          navigation.navigate('JournalEntry', { date: day.dateString }); 
        }}

        dayComponent={({ date, state }) => {
          const image = date ? markedDaysWithImages[date.dateString] : undefined;
          const isSelected = date?.dateString === selectedDate;
          const isToday = date?.dateString === today;

          return (
            <TouchableOpacity
            onPress={() => {
              if (date) {
                setSelectedDate(date.dateString);
                navigation.navigate('JournalEntry', { date: date.dateString });
              }
            }}
              style={{
                width: 50,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                backgroundColor: isSelected
                  ? '#BDC887'
                  : isToday
                    ? '#E8A9C8' // distinguish today's color
                    : 'transparent',
                borderRadius: 8,
              }}
            >
              {image && (
                <Image
                  source={image}
                  style={{
                    position: 'absolute',
                    width: 50,
                    height: 50,
                    borderRadius: 8,
                  }}
                />
              )}
              <Text
                style={{
                  color:
                    state === 'disabled'
                      ? '#E0E8BE'
                      : '#ffffff',
                  fontWeight: 'bold',
                  zIndex: 1,
                  fontSize: 16,
                }}
              >
                {date?.day ?? ''}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default CalendarComponent;
