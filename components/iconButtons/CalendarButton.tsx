import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { TouchableOpacity, View } from 'react-native';

const CalendarButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.push('/screens/CalendarComponent')}
      className="border-darkBrown rounded-full border-2 bg-background p-2 ">
      <Ionicons name="calendar-outline" size={20} color="rgb(71, 23, 24)" />
    </TouchableOpacity>
  );
};

export default CalendarButton;
