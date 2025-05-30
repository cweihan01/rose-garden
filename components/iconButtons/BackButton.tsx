import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import BackIcon from '../../assets/icons/back-icon.svg';

const BackButton = () => {
  return (
    <TouchableOpacity
      onPress={() => router.back()}
      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}>
      <BackIcon width={20} height={20} />
    </TouchableOpacity>
  );
};

export default BackButton;
