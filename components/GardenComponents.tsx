import {
  Group,
  Shadow,
  Oval,
  Blur,
  Line,
  useSVG,
  ImageSVG,
  Skia,
  Circle,
  Paint,
} from '@shopify/react-native-skia';
import { SeedStatus } from 'app/screens/GardenScreen';
import { FLOWER_SVGS } from 'assets/flowers/flowers';
import { PlantRow } from 'db/api';
import { useEffect, useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import {
  useSharedValue,
  useDerivedValue,
  withRepeat,
  withTiming,
  withDelay,
  SharedValue,
  useAnimatedReaction,
  Easing,
  clamp,
} from 'react-native-reanimated';
import { useGestureHandler, withTouchableHandler } from 'react-native-skia-gesture';

interface SeedProps {
  x: SharedValue<number>;
  y: SharedValue<number>;
  status: SharedValue<SeedStatus>;
}

export const Seed = ({ x, y, status }: SeedProps) => {
  // initial seed radius
  const initRadius = 20;
  const radius = useSharedValue(initRadius);
  const circleRadius = useDerivedValue(() => radius.value + 16);
  const circleColor = useDerivedValue(
    () =>
      status.value === 'init'
        ? withTiming('rgba(251, 249, 236, 0.9)', { duration: 300 })
        : withTiming('rgba(251, 249, 236, 0)', { duration: 300 }),
    [status]
  );

  // grab initial position of seed and keep the circle there always
  const circleXY = useRef({ x: 0, y: 0 });
  useEffect(() => {
    circleXY.current.x = x.value;
    circleXY.current.y = y.value;
  }, []);

  // combine translate and wiggle
  const maxAngle = useDerivedValue(() => (status.value === 'init' ? 30 : 10), [status]);
  const angle = useSharedValue(0);
  const shadowAlpha = useSharedValue(0.2);

  useEffect(() => {
    angle.value = withRepeat(withTiming(2 * Math.PI, { duration: 800 }), -1, false);
  }, []);

  useAnimatedReaction(
    () => {
      return status.value;
    },
    (currentValue, previousValue) => {
      if (currentValue !== previousValue) {
        if (currentValue !== 'init') {
          radius.value = withTiming(20, {
            duration: 300,
            easing: Easing.inOut(Easing.quad),
          });
          shadowAlpha.value = withTiming(0.4, {
            duration: 300,
            easing: Easing.inOut(Easing.quad),
          });
        } else {
          radius.value = withTiming(40, {
            duration: 300,
            easing: Easing.inOut(Easing.quad),
          });
          shadowAlpha.value = withTiming(0.2, {
            duration: 300,
            easing: Easing.inOut(Easing.quad),
          });
        }
      }
    }
  );
  const { width, height } = useWindowDimensions();

  const context = useSharedValue({ x: 0, y: 0 });
  const circleGesture = useGestureHandler({
    onStart: () => {
      'worklet'; // Remember the 'worklet' keyword
      context.value = {
        x: x.value,
        y: y.value,
      };
      if (status.value === 'init') {
        status.value = 'moving';
      }
    },
    onActive: ({ translationX, translationY }) => {
      'worklet';
      const marginX = 24;
      const minY = 144;
      const maxY = height - 72;

      x.value = clamp(context.value.x + translationX, marginX, width - marginX);
      y.value = clamp(context.value.y + translationY, minY, maxY);
    },
  });

  const transform = useDerivedValue(() => [
    { translateX: x.value },
    { translateY: y.value },
    // this will oscillate between -maxAngle/2 and +maxAngle/2
    { rotate: (Math.sin(angle.value) * (maxAngle.value / 2) * Math.PI) / 180 },
    { translateX: -radius.value },
    { translateY: -radius.value },
  ]);

  const shadowColor = useDerivedValue(() => {
    return `rgba(0, 0, 0, ${shadowAlpha.value})`;
  });

  const seedSize = useDerivedValue(() => radius.value * 2);

  const seedSvg = useSVG(require('assets/flowers/seed.svg.png'));
  const TouchableSVG = withTouchableHandler(ImageSVG);
  const touchablePath = useDerivedValue(() => {
    // big hitslop to make the seed easier to drag
    return Skia.Path.Make().addCircle(x.value, y.value, radius.value + 72);
  }, [x, y]);

  return (
    <>
      <Circle cx={circleXY.current.x} cy={circleXY.current.y} r={circleRadius} color={circleColor}>
        <Paint color="rgb(71, 23, 24)" style="stroke" strokeWidth={4} />
      </Circle>
      <Group transform={transform}>
        <Shadow dx={0} dy={8} blur={8} color={shadowColor} />
        <TouchableSVG
          svg={seedSvg}
          width={seedSize}
          height={seedSize}
          touchablePath={touchablePath}
          {...circleGesture}
        />
      </Group>
    </>
  );
};

export const Grid = ({ visible }: { visible: boolean }) => {
  const { width, height } = useWindowDimensions();

  const GRID_SPACING = width / 6; // or whatever
  const NUM_VLINES = Math.ceil(width / GRID_SPACING);
  const NUM_HLINES = Math.ceil(height / GRID_SPACING);

  const opacity = useDerivedValue(
    () => (visible ? withTiming(0.1, { duration: 300 }) : withTiming(0, { duration: 300 })),
    [visible]
  );

  const rgba = useDerivedValue(() => {
    return `rgba(255, 255, 255, ${opacity.value})`;
  });

  return (
    <>
      {Array.from({ length: NUM_VLINES }).map((_, i) => {
        const x = i * GRID_SPACING;
        return (
          <Line
            key={`v-${i}`}
            p1={{ x, y: 0 }}
            p2={{ x, y: height }}
            color={rgba}
            strokeWidth={2} // thicker lines for every other vertical line
          />
        );
      })}
      {/* horizontal grid lines */}
      {Array.from({ length: NUM_HLINES }).map((_, i) => {
        const y = i * GRID_SPACING;
        return (
          <Line
            key={`h-${i}`}
            p1={{ x: 0, y }}
            p2={{ x: width, y }}
            color={rgba}
            strokeWidth={2} // thicker lines for every other vertical line
          />
        );
      })}
    </>
  );
};

interface FlowerProps {
  flower: PlantRow;
}

export const Flower = ({ flower }: FlowerProps) => {
  const flowerSvg = useSVG(FLOWER_SVGS[flower.flowerName as keyof typeof FLOWER_SVGS].bud.uri);

  const width = 120;
  const height = 120;
  const maxAngle = 4;
  const angle = useSharedValue(0);
  useEffect(() => {
    const delay = ((flower.x + flower.y) * 100) % 1500; // change formula if needed
    const anim = withDelay(delay, withRepeat(withTiming(maxAngle, { duration: 2000 }), -1, true));
    angle.value = anim;
  }, []);

  const transform = useDerivedValue(() => [
    { rotate: ((angle.value - maxAngle / 2) * Math.PI) / 180 },
  ]);

  return (
    <Group transform={transform} origin={{ x: flower.x, y: flower.y }}>
      {/* subtle shadow */}
      <Oval
        // put center of oval at flower.x, flower.y
        x={flower.x - 19}
        y={flower.y - 4}
        width={38}
        height={40}
        color="rgba(48, 48, 48, 0.2)">
        <Blur blur={10} />
      </Oval>
      <ImageSVG
        svg={flowerSvg}
        // center bottom center on coordinate
        // + 14 is a hack for now, future make sure all assets have stems at bottom center
        x={flower.x - width / 2}
        // aligns flower stem bottom with seed bottom
        // magic values make the world go round .-.
        y={flower.y - height + 20}
        width={width}
        height={height}
      />
    </Group>
  );
};
