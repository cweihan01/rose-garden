import { Canvas, Circle, Fill, Group } from '@shopify/react-native-skia';
import { getPlants, PlantRow } from 'db/api';
import { useState, useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useSharedValue, withDecay, useDerivedValue } from 'react-native-reanimated';

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  console.log('flowers', flowers);

  useEffect(() => {
    const fetchPlants = async () => {
      const plants = await getPlants();
      setFlowers(plants);
    };
    fetchPlants();
  }, []);

  const { width, height } = useWindowDimensions();
  const leftBoundary = -width / 2;
  const topBoundary = -height / 2;
  const rightBoundary = width / 2;
  const bottomBoundary = height / 2;

  const panX = useSharedValue(0);
  const panY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onChange((e) => {
      panX.value = Math.max(leftBoundary, Math.min(rightBoundary, panX.value + e.changeX));
      panY.value = Math.max(topBoundary, Math.min(bottomBoundary, panY.value + e.changeY));
    })
    .onEnd((e) => {
      panX.value = withDecay({
        velocity: e.velocityX,
        clamp: [leftBoundary - width, rightBoundary],
      });
      panY.value = withDecay({
        velocity: e.velocityY,
        clamp: [topBoundary - height, bottomBoundary],
      });
    });

  const combinedGesture = Gesture.Simultaneous(gesture);
  const animatedTransform = useDerivedValue(
    () => [{ translateX: panX.value }, { translateY: panY.value }],
    [panX, panY]
  );

  return (
    <GestureDetector gesture={combinedGesture}>
      <Canvas style={{ width, height }}>
        <Fill color="green" />
        <Group transform={animatedTransform}>
          <Circle cx={width / 2} cy={height / 2} r={20} color="#3E3E" />
          {/* put more stuff here, they'll all pan together */}
        </Group>
      </Canvas>
    </GestureDetector>
  );
};

export default GardenScreen;
