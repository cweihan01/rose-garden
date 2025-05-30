import CalendarButton from 'components/iconButtons/CalendarButton';
import { View } from 'react-native';

const FakeCalendarButton = () => {
  return (
    <View className="hidden w-full flex-row">
      <CalendarButton />
    </View>
  );
};
export default FakeCalendarButton;
