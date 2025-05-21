import { Canvas, Image, Fill, Group, useImage, translate } from '@shopify/react-native-skia';
import { getPlants, PlantRow } from 'db/api';
import { ne } from 'drizzle-orm';
import { useState, useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  withDecay,
  useDerivedValue,
  withRepeat,
  withTiming,
  withSpring,
} from 'react-native-reanimated';

const applyResistance = (num: number, boundary: number, strength = 1) => {
  'worklet';
  // distance beyond the boundary
  const excess = num - boundary;
  return boundary + excess / (1 + Math.abs(excess) * strength);
};

const getPanForScale = (
  focalX: number,
  focalY: number,
  panX: number,
  panY: number,
  oldScale: number,
  newScale: number
) => {
  'worklet';
  // ok this is the brunt of it how to zoom on the focal (pinch) point
  // the way the transformations are done that we pan first then scale.
  // going backwards from screen space (focalX) -> canvas space (x),
  // the focal point in canvas space: x = (focalX - oldPan) / oldScale.
  // we want x to stay at the same screen space before and after the zoom
  // so we set (oldScale)(x) + (oldPan) = (newScale)(x) + (newPan)
  // and solve for newPan
  // substitute x and we get the below equations!
  const newPanX = focalX - (focalX - panX) * (newScale / oldScale);
  const newPanY = focalY - (focalY - panY) * (newScale / oldScale);
  return { newPanX, newPanY };
};

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  const { width, height } = useWindowDimensions();
  const scale = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const initialScale = useSharedValue(1);
  const initialPanX = useSharedValue(0);
  const initialPanY = useSharedValue(0);
  useEffect(() => {
    getPlants().then((plants) => setFlowers(plants.sort((a, b) => a.y - b.y)));
  }, []);

  const minScale = 1;
  const maxScale = 1.75;

  const panGesture = Gesture.Pan()
    .hitSlop({ left: -20 })
    .onStart(() => {
      initialPanX.value = panX.value;
      initialPanY.value = panY.value;
    })
    .onChange((e) => {
      const panEffectiveness = Math.min(1, Math.pow(scale.value - 0.2, 3));
      // console.log('panEffectiveness', panEffectiveness);
      const newPanX = panX.value + e.changeX * panEffectiveness;
      const newPanY = panY.value + e.changeY * panEffectiveness;
      panX.value = newPanX;
      // console.log('panEffectiveness', panEffectiveness);
      panY.value = newPanY;
    })
    .onEnd((e) => {
      const deceleration = 0.994;
      const velocityFactor = 0.5;
      panX.value = withDecay({
        velocity: e.velocityX,
        deceleration,
        velocityFactor,
        clamp: [width * (1 - scale.value), 0],
        rubberBandEffect: true,
        // dynamic factor so that it still bounces back nicely when zoomed in
        rubberBandFactor: 2 / scale.value,
      });
      panY.value = withDecay({
        velocity: e.velocityY,
        deceleration,
        velocityFactor,
        clamp: [height * (1 - scale.value), 0],
        rubberBandEffect: true,
        rubberBandFactor: 2 / scale.value,
      });
    });

  // pinch to zoom!
  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      initialScale.value = scale.value;
    })
    .onUpdate((e) => {
      // actual zoom logic
      // past max/min scale, apply resistance so it doesn't go too far over
      const rawScale = e.scale * initialScale.value;
      let newScale = rawScale;
      if (rawScale > maxScale) {
        newScale = applyResistance(rawScale, maxScale, 0.5);
      } else if (rawScale < minScale) {
        newScale = applyResistance(rawScale, minScale, 1);
      }
      const { newPanX, newPanY } = getPanForScale(
        e.focalX,
        e.focalY,
        panX.value,
        panY.value,
        scale.value,
        newScale
      );

      panX.value = newPanX;
      panY.value = newPanY;
      scale.value = newScale;
    })
    .onEnd((e) => {
      // handles zooming back to min/max scale
      // need to pan too for zoom to look natural
      const spring = {
        damping: 30,
        stiffness: 225,
        // critical damping! damping = 2 * sqrt(stiffness * mass)
        mass: 1,
        restDisplacementThreshold: 0.005,
        restSpeedThreshold: 0.005,
      };
      if (scale.value < minScale) {
        // if zoomed out too far, pan to center
        panX.value = withSpring(0, spring);
        panY.value = withSpring(0, spring);
        scale.value = withSpring(minScale, spring);
      } else if (scale.value > maxScale) {
        // if zoomed in too far, pan to focal point
        const { newPanX, newPanY } = getPanForScale(
          e.focalX,
          e.focalY,
          panX.value,
          panY.value,
          scale.value,
          maxScale
        );
        panX.value = withSpring(newPanX, spring);
        panY.value = withSpring(newPanY, spring);
        scale.value = withSpring(maxScale, spring);
      }
    });

  const combinedGesture = Gesture.Simultaneous(panGesture, pinchGesture);
  const animatedTransform = useDerivedValue(() => {
    return [{ translateX: panX.value }, { translateY: panY.value }, { scale: scale.value }];
  });

  const bg = useImage(require('assets/grass.jpg'));
  const bgOversize = 300;

  return (
    <View className="flex-1">
      <GestureDetector gesture={combinedGesture}>
        <Canvas style={{ width, height }}>
          <Group transform={animatedTransform}>
            <Image
              image={bg}
              x={-bgOversize}
              y={-bgOversize}
              width={width + bgOversize * 2}
              height={height + bgOversize * 2}
              fit="cover"
            />
            <Group>
              {flowers.map((flower) => (
                <Flower key={flower.id} flower={flower} />
              ))}
            </Group>
          </Group>
        </Canvas>
      </GestureDetector>
    </View>
  );
};

const Flower = ({ flower }: { flower: PlantRow }) => {
  const rose = useImage(require('assets/rose1.png'));
  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value = withRepeat(withTiming(10, { duration: 2000 }), -1, true);
  }, []);

  const transform = useDerivedValue(() => [{ rotate: ((angle.value - 5) * Math.PI) / 180 }]);

  return (
    <Group transform={transform} origin={{ x: flower.x + 30, y: flower.y + 60 }}>
      <Image image={rose} x={flower.x} y={flower.y} width={60} height={60} />
    </Group>
  );
};

export default GardenScreen;
