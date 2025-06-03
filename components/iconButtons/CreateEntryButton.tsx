import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

const CreateEntryButton = () => {
  return (
    <TouchableOpacity
      // right-4 matches indentation of navbar buttons
      // right-6 matches indentation of GreetingBanner and looks better imo
      className="absolute bottom-32 right-6 z-10 rounded-full border-2 border-outline bg-background p-4 opacity-90"
      hitSlop={16}
      onPress={() => {
        router.push('/screens/RoseBudThorn');
      }}>
      <Ionicons name="add-outline" size={32} color="rgb(71, 23, 24)" />
    </TouchableOpacity>
  );
};

export default CreateEntryButton;
