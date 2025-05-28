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
  enterFrom?: 'left' | 'right' | 'up' | 'down';
  className?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

const AnimatedEntranceView: React.FC<AnimatedEntranceViewProps> = ({
  delay = 0,
  duration = 600,
  enterFrom = 'left',
  className = '',
  style,
  children,
  ...props
}) => {
  const opacity = useSharedValue(0);
  const translate = useSharedValue(-12);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) });
      translate.value = withTiming(0, { duration, easing: Easing.inOut(Easing.cubic) });
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, duration, opacity, translate]);

  const animatedStyle = useAnimatedStyle(() => {
    let transform;
    switch (enterFrom) {
      case 'left':
        transform = [{ translateX: translate.value }];
        break;
      case 'right':
        transform = [{ translateX: -translate.value }];
        break;
      case 'up':
        transform = [{ translateY: translate.value }];
        break;
      case 'down':
        transform = [{ translateY: -translate.value }];
        break;
      default:
        transform = [{ translateX: translate.value }];
    }
    return {
      opacity: opacity.value,
      transform,
    };
  });

  return (
    <Animated.View style={[animatedStyle, style]} className={className} {...props}>
      {children}
    </Animated.View>
  );
};

export default AnimatedEntranceView;
