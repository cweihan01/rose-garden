import AntDesign from '@expo/vector-icons/AntDesign';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, Image, SafeAreaView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
// import { useNavigation, NavigationProp } from '@react-navigation/native';
import usePathStore from './PathStore';
type RootStackParamList = {
  JournalEntry: { date: string };
};

const CalendarComponent = () => {
  const router = useRouter();
  const roseBorder = require('assets/rose-calendar-border.png');
  const { currentIndex, setCurrentIndex } = usePathStore()

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth() + 1);

  const today = new Date().toISOString().split('T')[0];

  // background rose images
  const markedDaysWithImages: Record<string, any> = {
    '2025-05-10': require('assets/rose-petal.png'),
    '2025-05-11': require('assets/rose-petal.png'),
    '2025-05-12': require('assets/rose-petal.png'),
    '2025-05-13': require('assets/rose-petal.png'),
    '2025-05-01': require('assets/rose-petal.png'),
    '2025-05-21': require('assets/rose-petal.png'),
    '2025-05-16': require('assets/rose-petal.png'),
    '2025-05-26': require('assets/rose-petal.png'),
    '2025-05-30': require('assets/rose-petal.png'),
  };

  const goBack = () => {
    setCurrentIndex(0);
    router.replace('/');
  };

  const goGarden = () => {
    router.replace('/screens/GardenScreen');
  };

  return (
    <View className="flex-1 w-[100%] h-[100%] justify-center overflow-hidden" style={{ backgroundColor: "#FFFCED" }}>
  
  <View 
  style={{
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
    pointerEvents: 'none',
  }}
  >
  {/* Rose border images */}
  <Image
    source={roseBorder}
    style={{
      position: 'absolute',
      top: 190,
      left: 10,
      width: 130,
      height: 130,
      zIndex: 10,
      transform: [{ rotate: '0deg' }], 
      
    }}

  />
  <Image
    source={roseBorder}
    style={{
      position: 'absolute',
      top: 514,
      left: 250,
      width: 130,
      height: 130,
      zIndex: 10,
      transform: [{ rotate: '120deg' }, {scaleX: -1} ], 
    }}
  />
  </View>
      <TouchableOpacity onPress={goBack} style={{ position: 'absolute', top: 100, left: 30 }}>
          <AntDesign name="left" size={40} color="#CDA68C" />
        </TouchableOpacity>

        <TouchableOpacity onPress={goGarden}>
          <Text>Garden View</Text>
      </TouchableOpacity>


      <Calendar
        style={{
          borderRadius: 10,
          borderWidth: 1,
          borderColor: '#3B3B3B',
          margin: 40,
          paddingTop: 10,
          paddingBottom: 25,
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
          textDayFontSize: 12,
          textMonthFontSize: 20,
          textMonthFontWeight: 700,
          textDayHeaderFontSize: 15,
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
                width: 30,
                height: 30,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                backgroundColor: isSelected
                  ? '#67966A'
                  : isToday
                    ? '#ffffff' // distinguish today's color
                    : 'transparent',
                borderRadius: 30,
              }}
            >
              {image && (
                <Image
                  source={image}
                  style={{
                    position: 'absolute',
                    width: 11,
                    height: 12,
                    left: 21,
                    top: -4,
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
