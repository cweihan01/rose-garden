import { useRouter } from 'expo-router';
import { TouchableOpacity, Text, View } from 'react-native';

export default function Home() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <TouchableOpacity onPress={() => router.push('/screens/OnboardingScreen')}>
        <Text>Go to Onboarding</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/SignupScreen')}>
        <Text>Go to Signup</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/InterestScreen')}>
        <Text>Go to Interests</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/JournalDrawScreen')}>
        <Text>Go to Drawing</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/JournalTagTitle')}>
        <Text>Go to Journal Title + Tags</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/RoseBudThorn')}>
        <Text>Go to Rose Bud Thorn</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/GardenScreen')}>
        <Text>Go to Garden</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/screens/ProfileScreen')}>
        <Text>Go to Profile</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/DatabaseViewScreen')}>
        <Text>View Database (development)</Text>
      </TouchableOpacity>
    </View>
  );
}
