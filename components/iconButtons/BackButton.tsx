import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import BackIcon from '../../assets/icons/back-icon.svg';

const BackButton = () => {
  return (
    <TouchableOpacity onPress={() => router.back()}>
      <BackIcon width={18} height={18} />
    </TouchableOpacity>
  );
};

export default BackButton;
