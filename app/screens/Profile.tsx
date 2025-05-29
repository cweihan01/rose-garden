import { useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, Image, StyleSheet, SafeAreaView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View className="relative" style={{ padding: 16 }}>
        {/* Back Button */}
        <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', left: 16 }}>
          <Ionicons name="chevron-back" size={32} color="#2F5639" />
        </TouchableOpacity>
      </View>

      {/* Profile Header */}
      <Text style={styles.header} className="text-center text-2xl font-bold text-[#2F5639]">
        Profile
      </Text>

      {/* Profile Icon with Flower Image */}
      <View style={styles.profileIcon} className="flex items-center justify-center mb-6">
        <View className="relative h-28 w-28 items-center justify-center rounded-full bg-gray-200">
          <Image
            source={require('assets/rose-bud.png')} // Replace with your flower+user icon
            style={{ width: 100, height: 100 }}
            resizeMode="contain"
          />
        </View>
      </View>

      <Text style={styles.settingsText} className="mb-4 text-center text-lg font-semibold text-[#2F5639]">
        Settings
      </Text>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCED',
    padding: 16,
  },
  header: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2F5639',
    marginBottom: 16,
  },
  profileIcon: {
    marginBottom: 16,
  },
  settingsText: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2F5639',
    marginBottom: 8,
  }
});
