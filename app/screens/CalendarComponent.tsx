import AntDesign from '@expo/vector-icons/AntDesign';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, SafeAreaView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
// import { useNavigation, NavigationProp } from '@react-navigation/native';

import CalendarJournalEntriesList from './CalendarJournalEntriesList';

const CalendarComponent = () => {
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth() + 1);

  const today = new Date().toISOString().split('T')[0];

  // background rose images
  const markedDaysWithImages: Record<string, any> = {
    '2025-05-10': require('assets/calendar-petal.png'),
    '2025-05-11': require('assets/calendar-petal.png'),
    '2025-05-12': require('assets/calendar-petal.png'),
    '2025-05-13': require('assets/calendar-petal.png'),
    '2025-05-01': require('assets/calendar-petal.png'),
    '2025-05-21': require('assets/calendar-petal.png'),
    '2025-05-16': require('assets/calendar-petal.png'),
    '2025-05-26': require('assets/calendar-petal.png'),
    '2025-05-30': require('assets/calendar-petal.png'),
  };

  const goBack = () => {
    router.replace('/');
  };

  const goGarden = () => {
    router.replace('/screens/GardenScreen');
  };

  return (
    <SafeAreaView
      className="flex-column h-[100%] w-[100%] flex-1"
      style={{ backgroundColor: '#FFFCED', paddingVertical: 10 }}>
      <View
        className="flex-row items-center justify-between"
        style={{ paddingVertical: 8, paddingHorizontal: 16 }}>
        <TouchableOpacity onPress={goBack}>
          <AntDesign name="left" size={40} color="#CDA68C" />
        </TouchableOpacity>

        <TouchableOpacity onPress={goGarden}>
          <Text>Garden View</Text>
        </TouchableOpacity>
      </View>

      <Calendar
        style={{
          borderRadius: 10,
          borderWidth: 1,
          borderColor: '#3B3B3B',
          marginVertical: 10,
          marginHorizontal: 14,
          padding: 19,
        }}
        theme={{
          calendarBackground: '#B7D798',
          monthTextColor: '#3B3B3B',
          textMonthFontFamily: 'Fredoka',
          textDayHeaderFontFamily: 'Fredoka',
          textDayFontFamily: 'Fredoka',
          todayTextColor: '#3B3B3B',
          textSectionTitleColor: '#3B3B3B',
          dayTextColor: '#3B3B3B',
          arrowColor: '#3B3B3B',
          textDayFontSize: 20,
          textMonthFontSize: 24,
          textMonthFontWeight: 700,
          textDayHeaderFontSize: 14,
          textDayHeaderFontWeight: 600,
        }}
        onDayPress={(day) => {
          setSelectedDate(day.dateString);
        }}
        onMonthChange={({ year, month }) => {
          setCurrentYear(year);
          setCurrentMonth(month);
        }}
        dayComponent={({ date, state }) => {
          const image = date ? markedDaysWithImages[date.dateString] : undefined;
          const isSelected = date?.dateString === selectedDate;
          const isToday = date?.dateString === today;

          return (
            <TouchableOpacity
              onPress={() => {
                if (date) {
                  // Allow unselecting a calendar date
                  if (selectedDate && selectedDate === date.dateString) setSelectedDate(null);
                  else setSelectedDate(date.dateString);
                }
              }}
              style={{
                width: 45,
                height: 45,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                backgroundColor: isSelected
                  ? '#67966A'
                  : isToday
                    ? '#ffffff' // distinguish today's color
                    : 'transparent',
                borderRadius: 25,
              }}>
              {image && (
                <Image
                  source={image}
                  style={{
                    position: 'absolute',
                    width: 15,
                    height: 15,
                    right: 5,
                    top: 20,
                    borderRadius: 0,
                  }}
                />
              )}
              <Text
                style={{
                  color: state === 'disabled' ? '#ffffff' : '#3B3B3B',
                  fontWeight: 'bold',
                  zIndex: 1,
                  fontSize: 16,
                  fontFamily: 'Fredoka',
                }}>
                {date?.day ?? ''}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <View style={{ flex: 1 }}>
        <CalendarJournalEntriesList
          selectedDate={selectedDate}
          year={currentYear}
          month={currentMonth}
        />
      </View>
    </SafeAreaView>
  );
};

export default CalendarComponent;
