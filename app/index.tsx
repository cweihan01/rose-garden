import { useRouter } from 'expo-router';
import { TouchableOpacity, Text, View } from 'react-native';

export default function Home() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <TouchableOpacity onPress={() => router.push('/screens/LandingScreen')}>
        <Text>Go to About</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/GardenScreen')}>
        <Text>Go to Garden</Text>
      </TouchableOpacity>
    </View>
  );
}
