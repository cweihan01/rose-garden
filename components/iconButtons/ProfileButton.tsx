import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import ProfileIcon from 'assets/icons/profile-icon.svg';

const ProfileButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.push('/screens/ProfileScreen')}
      className="mr-1 rounded-full border-2 border-transparent bg-transparent p-2">
      <ProfileIcon width={20} height={20} />
    </TouchableOpacity>
  );
};

export default ProfileButton;
