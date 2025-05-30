import React, { useEffect } from 'react';
import { ViewProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';

export type AnimatedEntranceViewProps = ViewProps & {
  entranceDelay?: number;
  duration?: number;
  enterFrom?: 'left' | 'right' | 'up' | 'down';
  className?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  show?: boolean;
};

const AnimatedEntranceView: React.FC<AnimatedEntranceViewProps> = ({
  entranceDelay = 0,
  duration = 600,
  enterFrom = 'left',
  className = '',
  style,
  children,
  show = true,
  ...props
}) => {
  const opacity = useSharedValue(0);
  const translate = useSharedValue(-12);

  useEffect(() => {
    if (show) {
      const timeout = setTimeout(() => {
        opacity.value = withTiming(1, {
          duration,
          easing: Easing.inOut(Easing.cubic),
        });
        translate.value = withTiming(0, {
          duration,
          easing: Easing.inOut(Easing.cubic),
        });
      }, entranceDelay);
      return () => clearTimeout(timeout);
    } else {
      opacity.value = withTiming(0, {
        duration,
        easing: Easing.inOut(Easing.cubic),
      });
      translate.value = withTiming(-12, {
        duration,
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }, [show, entranceDelay, duration]);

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
