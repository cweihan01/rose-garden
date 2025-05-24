import { Image, Group, useImage } from '@shopify/react-native-skia';
import ZoomPanCanvas from 'components/ZoomPanCanvas';
import { getPlants, PlantRow } from 'db/api';
import { useState, useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSharedValue, useDerivedValue, withRepeat, withTiming } from 'react-native-reanimated';

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    getPlants().then((plants) => setFlowers(plants.sort((a, b) => a.y - b.y)));
  }, []);

  const bg = useImage(require('assets/grass.jpg'));
  const bgOversize = 300;

  return (
    <View className="flex-1">
      <ZoomPanCanvas>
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
      </ZoomPanCanvas>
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
