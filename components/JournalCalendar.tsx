import BackIcon from 'assets/icons/back-icon.svg';
import Petal from 'assets/rose-petal.svg';
import colors from 'colors';
import { memo } from 'react';
import { Text, TouchableOpacity, View, Image } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { DayState } from 'react-native-calendars/src/types';

interface JournalCalendarProps {
  selectedDate: string | null;
  setSelectedDate: (date: string | null) => void;
  setCurrentYear: (year: number) => void;
  setCurrentMonth: (month: number) => void;
  entryDates: Set<string>;
}
const JournalCalendar = memo(
  ({
    selectedDate,
    setSelectedDate,
    setCurrentYear,
    setCurrentMonth,
    entryDates,
  }: JournalCalendarProps) => {
    const roseBorder = require('assets/rose-calendar-border.png');
    return (
      <View className="relative">
        <Calendar
          style={{
            borderRadius: 8,
            borderWidth: 2,
            borderColor: colors.outline,
            marginVertical: 36,
            paddingBottom: 12,
            paddingTop: 4,
          }}
          renderArrow={(direction) => (
            <BackIcon
              width={12}
              height={12}
              transform={`scale(${direction === 'left' ? 1 : -1}, 1)`}
            />
          )}
          theme={{
            calendarBackground: colors.primary,
            monthTextColor: colors.textDark,
            textMonthFontFamily: 'Fredoka',
            textDayHeaderFontFamily: 'Fredoka',
            textDayFontFamily: 'Fredoka',
            dayTextColor: colors.textDark,
            arrowColor: colors.textDark,
            textMonthFontSize: 16,
            textMonthFontWeight: 600,
            textDayHeaderFontSize: 16,
            textDayHeaderFontWeight: '600',
            textSectionTitleColor: colors.textLight,
            weekVerticalMargin: 2,
          }}
          onMonthChange={({ year, month }) => {
            setCurrentYear(year);
            setCurrentMonth(month);
          }}
          dayComponent={({ date, state }) => {
            if (!date) return null;
            const showPetal = date ? entryDates.has(date.dateString) : false;
            const isSelected = date?.dateString === selectedDate;

            return (
              <CalendarDay
                date={date}
                state={state}
                setSelectedDate={setSelectedDate}
                isSelected={isSelected}
                showPetal={showPetal}
              />
            );
          }}
        />
        <View className="pointer-events-none absolute h-full w-full">
          <Image
            source={roseBorder}
            style={{
              position: 'absolute',
              top: -20,
              left: -36,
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
              bottom: -20,
              right: -36,
              width: 130,
              height: 130,
              transform: [{ rotate: '120deg' }, { scaleX: -1 }],
              zIndex: 1,
            }}
            resizeMode="contain"
          />
        </View>
      </View>
    );
  }
);
JournalCalendar.displayName = 'JournalCalendar';

interface CalendarDayProps {
  date: string & DateData;
  state: DayState | undefined;
  setSelectedDate: (date: string | null) => void;
  isSelected: boolean;
  showPetal: boolean;
}

const CalendarDay = memo(
  ({ date, state, setSelectedDate, isSelected, showPetal }: CalendarDayProps) => {
    const bg = isSelected
      ? colors.secondary
      : new Date().toDateString() === new Date(`${date.dateString}T00:00:00`).toDateString()
        ? colors.background // distinguish today's color
        : 'transparent';

    return (
      <TouchableOpacity
        disabled={state === 'disabled'}
        onPress={() => {
          if (date) {
            // Allow unselecting a calendar date
            if (isSelected) setSelectedDate(null);
            else setSelectedDate(date.dateString);
          }
        }}
        className="relative size-10 items-center justify-center rounded-full p-2"
        style={{
          backgroundColor: bg,
          opacity: state === 'disabled' ? 0.25 : 1,
        }}>
        {showPetal && (
          <Petal
            style={{
              position: 'absolute',
              width: 11,
              height: 12,
              right: 0,
              top: -2,
            }}
          />
        )}
        <Text className="font-fredoka text-base font-medium text-textDark">{date?.day ?? ''}</Text>
      </TouchableOpacity>
    );
  }
);
CalendarDay.displayName = 'CalendarDay';

export default JournalCalendar;
