import AntDesign from '@expo/vector-icons/AntDesign';
import { getJournalEntriesByMonth, JournalEntryRow } from 'db/api';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, SafeAreaView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';

import CalendarJournalEntriesList from './CalendarJournalEntriesList';
import usePathStore from './PathStore';
import CalendarButton from 'components/iconButtons/CalendarButton';
import ProfileButton from 'components/iconButtons/ProfileButton';
import GardenButton from 'components/iconButtons/GardenButton';

const CalendarComponent = () => {
  const router = useRouter();
  const roseBorder = require('assets/rose-calendar-border.png');
  const { setCurrentIndex } = usePathStore();

  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth() + 1);
  const today = new Date().toISOString().split('T')[0];

  // Load all entries for the current month
  useEffect(() => {
    (async () => {
      const rows = await getJournalEntriesByMonth(currentMonth, currentYear);
      rows.sort((a, b) => (a.date < b.date ? 1 : -1));
      setEntries(rows);
    })();
  }, [currentMonth, currentYear]);

  // Build a lookup of dates that have entries
  const datesOfEntries = new Set(entries.map((e) => e.date));

  const goBack = () => {
    setCurrentIndex(0);
    router.replace('/');
  };

  const goGarden = () => {
    router.replace('/screens/GardenScreen');
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex flex-row justify-end">
              <ProfileButton />
              <GardenButton />
            </View>
          ),
        }}
      />
      <SafeAreaView className="h-[100%] w-[100%] " style={{ backgroundColor: '#FFFCED' }}>
        <View style={{ pointerEvents: 'none', zIndex: 2 }}>
          <Image
            source={roseBorder}
            style={{
              position: 'absolute',
              top: -10,
              width: 130,
              height: 130,
              transform: [{ rotate: '0deg' }],
              zIndex: 1,
            }}
            resizeMode="contain"
          />
          <Image
            source={roseBorder}
            style={{
              position: 'absolute',
              top: 285,
              left: 250,
              width: 130,
              height: 130,
              transform: [{ rotate: '120deg' }, { scaleX: -1 }],
              zIndex: 1,
            }}
            resizeMode="contain"
          />
        </View>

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
            const showPetal = date ? datesOfEntries.has(date.dateString) : false;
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
                  height: 25,
                  justifyContent: 'center',
                  alignItems: 'center',
                  position: 'relative',
                  backgroundColor: isSelected
                    ? '#67966A'
                    : isToday
                      ? '#ffffff' // distinguish today's color
                      : 'transparent',
                  borderRadius: 30,
                }}>
                {showPetal && (
                  <Image
                    source={require('assets/calendar-petal.png')}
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
          <CalendarJournalEntriesList entries={entries} selectedDate={selectedDate} />
        </View>
      </SafeAreaView>
    </>
  );
};

export default CalendarComponent;
