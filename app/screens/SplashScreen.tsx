import React, { useEffect } from 'react';
import { SafeAreaView, View, Image, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function SplashScreen() {
  const router = useRouter();
  const { redirectTo } = useLocalSearchParams<{
    redirectTo: string;
  }>();

  useEffect(() => {
    if (redirectTo) {
      // Wait a while before redirecting
      const timer = setTimeout(() => {
        router.replace(redirectTo);
      }, 700);

      return () => clearTimeout(timer);
    }
  }, [redirectTo, router]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-primary">
      {/* Rose icon and background circle */}
      <View className="items-center justify-center py-4">
        <Image
          source={require('assets/filled-circle.png')}
          className="h-40 w-40"
          resizeMode="contain"
        />
        <Image
          source={require('assets/rose-write-icon.png')}
          className="absolute h-40 w-40"
          resizeMode="contain"
        />
      </View>

      {/* Rose Garden text */}
      <Text className="mt-6 font-fredoka text-5xl font-extrabold text-textDark">Rose Garden</Text>
    </SafeAreaView>
  );
}
