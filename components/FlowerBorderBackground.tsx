import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import Lily from 'assets/svg-flowers/LilyComponent';
import Rose from 'assets/svg-flowers/RoseComponent';
import Tulip from 'assets/svg-flowers/TulipComponent';
import LilyOfTheValley from 'assets/svg-flowers/Lily_Of_The_Valley_Component';

type Props = {
  children: React.ReactNode;
};

export default function FlowerBorderBackground({ children }: Props) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        {/* Prevent scrolling when keyboard is up */}
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!keyboardVisible}>
          <View className="min-h-screen flex-1 justify-start px-6 pt-20">
            {children}

            {/* Flowers around the border */}
            <View className="absolute -left-8 top-20" style={{ transform: [{ rotate: '50deg' }] }}>
              <Rose color="#E53E3E" width={100} height={100} />
            </View>
            <View
              className="absolute -right-8 top-40"
              style={{ transform: [{ rotate: '-50deg' }] }}>
              <Lily color="#FFFFFF" width={100} height={100} />
            </View>
            <View
              className="absolute -left-8 bottom-80"
              style={{ transform: [{ rotate: '30deg' }] }}>
              <Tulip color="#FFD573" width={100} height={100} />
            </View>
            <View
              className="absolute -right-10 bottom-60"
              style={{ transform: [{ rotate: '-30deg' }] }}>
              <LilyOfTheValley color="#A6D5FF" width={120} height={120} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
