import ProfileIcon from 'assets/icons/profile-icon.svg';
import Iris from 'assets/svg-flowers/iris.svg';
import Lily from 'assets/svg-flowers/lily.svg';
import LilyOfTheValley from 'assets/svg-flowers/lily_of_the_valley.svg';
import Tulip from 'assets/svg-flowers/tulip.svg';
import { getUser } from 'db/api';
import { useEffect, useState } from 'react';
import { View, Text, Image, SafeAreaView, TouchableOpacity } from 'react-native';

type User = {
  id: number;
  name: string;
  age: number;
  email: string;
  profilePic: string | null;
  createdOn: string;
  updatedAt: string;
};

export default function ProfileScreen() {
  const [user, SetUser] = useState<User | null>(null);
  const HARDCODE = true;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Assuming you have a function to get the current user
        const currentUser = await getUser();
        SetUser(currentUser);
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    fetchUser();
  }, []);

  return (
    <SafeAreaView className="flex-1 justify-center bg-background">
      {/* Profile Icon with Flower Image */}
      <View className="mb-6 flex items-center justify-center">
        <View className="relative h-36 w-36 items-center justify-center rounded-full bg-[#C4E3B2]">
          {user?.profilePic && !HARDCODE ? (
            <Image
              source={{ uri: user?.profilePic }}
              className="h-full w-full rounded-full"
              resizeMode="cover"
            />
          ) : (
            <ProfileIcon style={{ width: 100, height: 100, backgroundColor: 'text-secondary' }} />
          )}
        </View>
      </View>

      <View className="flex flex-row items-center justify-center">
        <Text className="text-darkBrown mb-5 font-fredoka text-3xl font-semibold">Profile</Text>
      </View>

      <View className="flex flex-col px-8">
        {/* My Account Section */}
        <Text className="text-darkBrown mb-3 font-fredoka text-xl font-semibold">My Account</Text>

        <View className="border-darkBrown mb-8 overflow-hidden rounded-xl border">
          {/* Name Field */}
          <View className="flex-row items-center justify-between border-b border-gray-300 bg-white px-4 py-3">
            <Text className="mb-1 font-fredoka text-lg text-gray-600">Name</Text>
            <Text className="font-fredoka text-lg text-gray-800">{user?.name}</Text>
          </View>

          {/* Email Field */}
          <View className="flex-row items-center justify-between bg-white px-4 py-3">
            <Text className="mb-1 font-fredoka text-lg text-gray-600">Email</Text>
            <Text className="font-fredoka text-lg text-gray-400">{user?.email}</Text>
          </View>
        </View>

        {/* Notifications Section */}
        <Text className="text-darkBrown mb-3 font-fredoka text-xl font-semibold">
          Notifications
        </Text>

        {/* Daily Reminder */}
        <View className="border-darkBrown mb-8 flex flex-row items-center justify-between rounded-xl border bg-white px-4 py-3">
          <Text className="text-darkBrown font-fredoka text-base text-lg">Daily Reminder</Text>
          <Text className="text-large font-fredoka text-base text-gray-400">Off</Text>
        </View>

        <View className="mb-3 flex-row items-center justify-between px-1">
          <Text className="text-darkBrown font-fredoka text-xl font-semibold">Flowers</Text>
          <TouchableOpacity>
            <Text className="font-fredoka text-sm text-textDark">See More</Text>
          </TouchableOpacity>
        </View>

        {/* Flower Card Container */}
        <View className="border-darkBrown rounded-2xl border bg-white px-4 py-5">
          <View className="flex-row justify-between">
            {/* Flower Item */}
            <View className="items-center space-y-2">
              <LilyOfTheValley width={60} height={60} />
              <Text className="text-darkBrown font-fredoka">Rose</Text>
            </View>

            <View className="items-center space-y-2">
              <Lily width={60} height={60} />
              <Text className="text-darkBrown font-fredoka">Lily</Text>
            </View>

            <View className="items-center space-y-2">
              <Tulip width={60} height={60} />
              <Text className="text-darkBrown font-fredoka">Tulip</Text>
            </View>

            <View className="items-center space-y-2">
              <Iris width={60} height={60} />
              <Text className="text-darkBrown font-fredoka">Daisy</Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
