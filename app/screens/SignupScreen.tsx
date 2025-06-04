import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { addUser } from 'db/api';
import FlowerBorderBackground from 'components/FlowerBorderBackground';

export default function SignupScreen() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');

  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const validateEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

  const onSignUp = async () => {
    let valid = true;
    setUsernameError('');
    setEmailError('');
    setPasscodeError('');

    if (!username.trim()) {
      setUsernameError('Username is required.');
      valid = false;
    }
    if (!email.trim()) {
      setEmailError('Email is required.');
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    }
    if (!passcode) {
      setPasscodeError('Passcode is required.');
      valid = false;
    } else if (passcode.length < 6) {
      setPasscodeError('Passcode must be at least 6 characters.');
      valid = false;
    }

    if (valid) {
      await addUser(username.trim(), email.trim(), passcode.trim());
      router.replace('/screens/InterestScreen');
    }
  };

  return (
    <FlowerBorderBackground>
      {/* Title */}
      <Text
        className="text-darkBrown text-center font-fredoka text-5xl font-bold"
        style={{ lineHeight: 50, marginBottom: 30 }}>
        Welcome to{'\n'}Rose Garden
      </Text>

      {/* Username label and input */}
      <Text className="text-darkBrown mb-1 font-fredoka text-lg">Username</Text>
      <TextInput
        value={username}
        onChangeText={setUsername}
        placeholder="Enter your username"
        placeholderTextColor="#47171899"
        className="border-darkBrown text-darkBrown w-full rounded-xl border bg-background px-4 font-fredoka"
        style={{height: 40}}
      />
      <Text className="text-sm text-red-500 font-fredoka" style={{ marginBottom: 10 }}>
        {usernameError}
      </Text>

      {/* Email label and input */}
      <Text className="text-darkBrown mb-1 font-fredoka text-lg">Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Enter your email"
        placeholderTextColor="#47171899"
        keyboardType="email-address"
        autoCapitalize="none"
        className="border-darkBrown text-darkBrown w-full rounded-xl border bg-background px-4 font-fredoka"
        style={{height: 40}}
      />
      <Text className="text-sm text-red-500 font-fredoka" style={{ marginBottom: 10 }}>
        {emailError}
      </Text>

      {/* Passcode label and input */}
      <Text className="text-darkBrown mb-1 font-fredoka text-lg">Passcode</Text>
      <TextInput
        value={passcode}
        onChangeText={setPasscode}
        placeholder="Enter your passcode"
        placeholderTextColor="#47171899"
        secureTextEntry
        className="border-darkBrown text-darkBrown w-full rounded-xl border bg-background px-4 font-fredoka"
        style={{height: 40}}
      />
      <Text className="text-sm text-red-500 font-fredoka" style={{ marginBottom: 10 }}>
        {passcodeError}
      </Text>

      {/* Sign up button */}
      <TouchableOpacity
        onPress={onSignUp}
        className="self-center rounded-full bg-accent px-10 py-3">
        <Text className="font-fredoka text-lg font-semibold text-white">Sign Up</Text>
      </TouchableOpacity>
    </FlowerBorderBackground>
  );
}
