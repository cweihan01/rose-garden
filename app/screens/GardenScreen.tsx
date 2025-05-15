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

const applyResistance = (num: number, strength = 200) => {
  'worklet'; // something about Reanimated and running on the UI thread
  return num / (1 + Math.abs(num) / strength);
};

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);

  useEffect(() => {
    const fetchPlants = async () => {
      const plants = await getPlants();
      // sort by y so we draw in right z order
      setFlowers(plants.sort((a, b) => a.y - b.y));
    };
    fetchPlants();
  }, []);

  const { width, height } = useWindowDimensions();
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const spring = { damping: 30, stiffness: 180 };
  const panGesture = Gesture.Pan()
    .onChange((e) => {
      panX.value += e.changeX;
      panY.value += e.changeY;
    })
    .onEnd((e) => {
      const deceleration = 0.994;
      const velocityFactor = 0.5;
      panX.value = withDecay({
        velocity: e.velocityX,
        deceleration,
        velocityFactor,
      });
      panY.value = withDecay({
        velocity: e.velocityY,
        deceleration,
        velocityFactor,
      });
    });

  const scale = useSharedValue(1);

  const minScale = 1;
  const maxScale = 2;
  // const focalX = useSharedValue(0);
  // const focalY = useSharedValue(0);
  const pinchGesture = Gesture.Pinch().onChange((e) => {
    const focalX = e.focalX;
    const focalY = e.focalY;
    const nextScale = scale.value * e.scaleChange;
    const dx = focalX - (focalX - panX.value) * (nextScale / scale.value);
    const dy = focalY - (focalY - panY.value) * (nextScale / scale.value);

    panX.value = dx;
    panY.value = dy;
    scale.value = nextScale;
  });
  // .onEnd(() => {
  //   if (scale.value < minScale) {
  //     scale.value = withSpring(minScale, spring);
  //   } else if (scale.value > maxScale) {
  //     scale.value = withSpring(maxScale, spring);
  //   }
  // });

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

  const flowerWidth = 60;
  const flowerHeight = 60;
  const pivotX = flowerWidth / 2 + flower.x;
  const pivotY = flowerHeight + flower.y;

  const maxAngleDisplacement = 5;

  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value = withRepeat(withTiming(maxAngleDisplacement * 2, { duration: 2000 }), -1, true);
  }, []);

  const transform = useDerivedValue(() => {
    const rad = ((angle.value - maxAngleDisplacement) * Math.PI) / 180;

    return [{ rotate: rad }];
  }, [angle]);
  return (
    <Group transform={transform} origin={{ x: pivotX, y: pivotY }}>
      <Image image={rose} x={flower.x} y={flower.y} width={flowerWidth} height={flowerHeight} />
    </Group>
  );
};

export default GardenScreen;
