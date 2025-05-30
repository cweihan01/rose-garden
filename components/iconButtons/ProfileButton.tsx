import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

const ProfileButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.push('/screens/ProfileScreen')}
      className="mr-1 rounded-full border-2 border-transparent bg-transparent p-2">
      <Ionicons name="person-outline" size={20} color="rgb(71, 23, 24)" />
    </TouchableOpacity>
  );
};

export default ProfileButton;
