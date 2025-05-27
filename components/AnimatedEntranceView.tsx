import React, { useEffect } from 'react';
import { ViewProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';

type AnimatedEntranceViewProps = ViewProps & {
  delay?: number; // ms to wait before animating
  duration?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

const AnimatedEntranceView: React.FC<AnimatedEntranceViewProps> = ({
  delay = 0,
  duration = 600,
  className = '',
  style,
  children,
  ...props
}) => {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-12);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) });
      translateX.value = withTiming(0, { duration, easing: Easing.inOut(Easing.cubic) });
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, duration, opacity, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, style]} className={className} {...props}>
      {children}
    </Animated.View>
  );
};

export default AnimatedEntranceView;
