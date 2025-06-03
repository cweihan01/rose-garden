import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';

// SVG flower components
import Lily from 'assets/svg-flowers/LilyComponent';
import Rose from 'assets/svg-flowers/RoseComponent';
import Tulip from 'assets/svg-flowers/TulipComponent';
import LilyOfTheValley from 'assets/svg-flowers/Lily_Of_The_Valley_Component';

export default function SignupScreen() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');

  const onSignIn = () => {
    router.push('/screens/CalendarComponent');
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
          <View className="h-screen justify-center px-6">
            {/* Title */}
            <Text
              className="text-darkBrown text-center font-fredoka text-5xl font-bold"
              style={{ lineHeight: 50, marginBottom: 30 }}>
              Welcome to{'\n'}Rose Garden
            </Text>

            {/* Username label and input */}
            <Text className="text-darkBrown mb-1 font-fredoka text-sm">Username</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              placeholderTextColor="#47171899"
              className="border-darkBrown text-darkBrown mb-6 w-full rounded-xl border bg-background px-4 py-3 font-fredoka"
            />

            {/* Email label and input */}
            <Text className="text-darkBrown mb-1 font-fredoka text-sm">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#47171899"
              keyboardType="email-address"
              autoCapitalize="none"
              className="border-darkBrown text-darkBrown mb-6 w-full rounded-xl border bg-background px-4 py-3 font-fredoka"
            />

            {/* Passcode label and input */}
            <Text className="text-darkBrown mb-1 font-fredoka text-sm">Passcode</Text>
            <TextInput
              value={passcode}
              onChangeText={setPasscode}
              placeholder="Enter your passcode"
              placeholderTextColor="#47171899"
              secureTextEntry
              className="border-darkBrown text-darkBrown mb-6 w-full rounded-xl border bg-background px-4 py-3 font-fredoka"
            />

            {/* Sign in button */}
            <TouchableOpacity
              onPress={onSignIn}
              className="self-center rounded-full bg-accent px-10 py-3">
              <Text className="font-fredoka text-lg font-semibold text-white">Sign In</Text>
            </TouchableOpacity>

            {/* Flowers around the border */}
            <View className="absolute -left-8 -top-8" style={{ transform: [{ rotate: '50deg' }] }}>
              <Rose color="#E53E3E" width={100} height={100} />
            </View>
            <View className="absolute -right-8 top-2" style={{ transform: [{ rotate: '-50deg' }] }}>
              <Lily color="#FFFFFF" width={100} height={100} />
            </View>
            <View
              className="absolute -bottom-10 -left-8"
              style={{ transform: [{ rotate: '30deg' }] }}>
              <Tulip color="#FFD573" width={100} height={100} />
            </View>
            <View
              className="absolute -bottom-10 -right-10"
              style={{ transform: [{ rotate: '-30deg' }] }}>
              <LilyOfTheValley color="#A6D5FF" width={120} height={120} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
