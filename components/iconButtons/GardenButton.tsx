import { router } from 'expo-router';
import { TouchableOpacity, View } from 'react-native';

import RoseIcon from '../../assets/icons/rose-icon.svg';

const GardenButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.push('/screens/GardenScreen')}
      className="border-darkBrown rounded-full border-2 bg-primary p-2 ">
      <RoseIcon width={20} height={20} className="z-99" />
    </TouchableOpacity>
  );
};

export default GardenButton;
