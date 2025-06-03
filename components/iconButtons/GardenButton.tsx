import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import RoseIcon from '../../assets/icons/rose-icon.svg';

const GardenButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.replace('/screens/GardenScreen')}
      className="border-outline rounded-full border-2 bg-primary p-2 ">
      <RoseIcon width={20} height={20} className="z-99" />
    </TouchableOpacity>
  );
};

export default GardenButton;
