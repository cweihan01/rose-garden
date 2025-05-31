import Petal from 'assets/rose-petal.svg';
import colors from 'colors';
import { memo } from 'react';
import { Text, TouchableOpacity, View, Image } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { DayState } from 'react-native-calendars/src/types';
import BackIcon from 'assets/icons/back-icon.svg';
import roseBorder from 'assets/rose-calendar-border.png';

interface JournalCalendarProps {
  selectedDate: string | null;
  setSelectedDate: (date: string | null) => void;
  today: string;
  setCurrentYear: (year: number) => void;
  setCurrentMonth: (month: number) => void;
  entryDates: Set<string>;
}
const JournalCalendar = memo(
  ({
    selectedDate,
    setSelectedDate,
    today,
    setCurrentYear,
    setCurrentMonth,
    entryDates,
  }: JournalCalendarProps) => {
    return (
      <View className="relative">
        <Calendar
          style={{
            borderRadius: 10,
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
            const showPetal = date ? entryDates.has(date.dateString) : false;
            const isSelected = date?.dateString === selectedDate;
            const isToday = date?.dateString === today;

            return (
              <CalendarDay
                date={date}
                state={state}
                setSelectedDate={setSelectedDate}
                isToday={isToday}
                isSelected={isSelected}
                showPetal={showPetal}
              />
            );
          }}
        />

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
            bottom: -24,
            right: -28,
            width: 130,
            height: 130,
            transform: [{ rotate: '120deg' }, { scaleX: -1 }],
            zIndex: 1,
          }}
          resizeMode="contain"
        />
      </View>
    );
  }
);
JournalCalendar.displayName = 'JournalCalendar';

interface CalendarDayProps {
  date: (string & DateData) | undefined;
  state: DayState | undefined;
  setSelectedDate: (date: string | null) => void;
  isToday: boolean;
  isSelected: boolean;
  showPetal: boolean;
}

const CalendarDay = memo(
  ({ date, state, setSelectedDate, isToday, isSelected, showPetal }: CalendarDayProps) => {
    const bg = isSelected
      ? colors.secondary
      : isToday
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
