import { View, Text, TouchableOpacity, TextInput, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Dropdown } from 'react-native-element-dropdown';

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#FCF8E8] px-6 pt-12">
      {/* Back Button */}
      <TouchableOpacity
        onPress={() => router.back()}
        className="h-10 w-10 items-center justify-center">
        <Text className="text-3xl text-[#D1A178]">{'←'}</Text>
      </TouchableOpacity>

      {/* Profile Header */}
      <Text
        className="mb-6 text-center text-2xl font-bold text-[#000]"
        style={{ fontFamily: 'Fredoka' }}>
        Profile
      </Text>

      {/* Profile Icon with Flower Image */}
      <View className="mb-8 items-center">
        <View className="relative h-28 w-28 items-center justify-center rounded-full bg-gray-200">
          <Image
            source={require('assets/rose-bud.png')} // Replace with your flower+user icon
            style={{ width: 100, height: 100 }}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* My Account Section */}
      <Text className="mb-2 text-lg font-semibold text-[#000]" style={{ fontFamily: 'Fredoka' }}>
        My Account
      </Text>

      {/* Name Field */}
      <View className="mb-4 rounded-xl border border-gray-300 bg-white px-4 py-3">
        <Text className="mb-1 text-sm text-gray-600">Name</Text>
        <Text className="text-base text-gray-800">Violet</Text>
      </View>

      {/* Email Field */}
      <View className="mb-6 rounded-xl border border-gray-300 bg-white px-4 py-3">
        <Text className="mb-1 text-sm text-gray-600">Email</Text>
        <Text className="text-base text-gray-400">violet123@gmail.com</Text>
      </View>

      {/* Notifications Section */}
      <Text className="mb-2 text-lg font-semibold text-[#000]" style={{ fontFamily: 'Fredoka' }}>
        Notifications
      </Text>

      {/* Dropdown - Daily Reminder */}
      <View className="rounded-xl border border-gray-300 bg-white px-4 py-3">
        <Dropdown
          data={[
            { key: '1', value: 'Off' },
            { key: '2', value: 'On' },
          ]}
          onChange={function (item: any): void {
            throw new Error('Function not implemented.');
          }}
          labelField=""
          valueField=""
        />
      </View>
    </View>
  );
}
