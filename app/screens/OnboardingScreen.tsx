import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import {
  SafeAreaView,
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  PanResponder,
} from 'react-native';

const PAGES = [
  {
    title: 'Turn each day into a flower',
    subtitle:
      'Every day, you can choose to start an entry by planting a flower with a rose, bud and thorn',
    buttonLabel: 'Next',
  },
  {
    title: 'Plant a Rose!',
    subtitle:
      "What's something that was the best part of your day, or something that made you smile?",
    buttonLabel: 'Next',
    highlight: 'rose',
  },
  {
    title: 'Now your Bud!',
    subtitle: 'What are you looking forward to, or want to improve?',
    buttonLabel: 'Next',
    highlight: 'bud',
  },
  {
    title: 'Add a Thorn!',
    subtitle: "What's something you want to work on, or been tough today?",
    buttonLabel: 'Sign Up',
    highlight: 'thorn',
  },
];

export default function OnboardingFlower() {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Re-create panResponder on every render so it sees the latest currentPage
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 20;
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -50 && currentPage < PAGES.length - 1) {
        setCurrentPage(currentPage + 1);
      } else if (gestureState.dx > 50 && currentPage > 0) {
        setCurrentPage(currentPage - 1);
      }
    },
  });

  // Navigate to next page or signup page if on last page
  const onActionPress = () => {
    if (currentPage < PAGES.length - 1) {
      setCurrentPage(currentPage + 1);
    } else {
      // TEMP: navigate to profile screen until signup screen implemented
      router.push('/screens/ProfileScreen');
    }
  };

  // Fade in new page
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [currentPage]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-start" {...panResponder.panHandlers}>
        {/* Green hill at bottom */}
        <Image
          source={require('assets/green-hill.png')}
          className="absolute bottom-0 w-full"
          resizeMode="stretch"
        />

        {/* Overlay circle around rose/bud/thorn */}
        {PAGES[currentPage].highlight === 'rose' && (
          <Animated.Image
            source={require('assets/filled-circle.png')}
            className="absolute left-[99px] top-[210px] h-[180px] w-[180px]"
            resizeMode="contain"
            style={{ opacity: fadeAnim }}
          />
        )}
        {PAGES[currentPage].highlight === 'bud' && (
          <Animated.Image
            source={require('assets/filled-circle.png')}
            className="absolute left-[99px] top-[390px] h-[180px] w-[180px]"
            resizeMode="contain"
            style={{ opacity: fadeAnim }}
          />
        )}
        {PAGES[currentPage].highlight === 'thorn' && (
          <Animated.Image
            source={require('assets/filled-circle.png')}
            className="absolute left-[99px] top-[540px] h-[180px] w-[180px]"
            resizeMode="contain"
            style={{ opacity: fadeAnim }}
          />
        )}

        {/* Rose in center of screen */}
        <Image
          source={require('assets/rose-transparent.png')}
          className="absolute left-[110px] top-[-21px] h-[1000px] w-[160px]"
          resizeMode="contain"
        />

        {/* Title and subtitle */}
        <Animated.View
          className="absolute top-[100px] w-[90%] items-center px-5"
          style={{ opacity: fadeAnim }}>
          <Text className="text-darkBrown mb-3 text-center font-fredoka text-2xl">
            {PAGES[currentPage].title}
          </Text>
          <Text className="text-darkBrown text-center font-fredoka text-base leading-[22px]">
            {PAGES[currentPage].subtitle}
          </Text>
        </Animated.View>

        {/* 4 dots at bottom and next/signup button */}
        <View className="absolute bottom-[40px] w-full items-center">
          <View className="mb-4 flex-row items-center justify-center">
            {PAGES.map((_, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setCurrentPage(idx)}
                className={`border-darkBrown mx-[6px] h-[12px] w-[12px] rounded-full border ${
                  currentPage === idx ? 'bg-[#B09888]' : 'bg-background'
                }`}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={onActionPress}
            className="border-darkBrown w-[140px] items-center justify-center rounded-full border-2 bg-[#FF4D4D] px-9 py-3">
            <Text className="font-fredoka text-lg font-extrabold text-white">
              {PAGES[currentPage].buttonLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
