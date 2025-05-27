import { Image, Group, useImage, Skia } from '@shopify/react-native-skia';
import { FLOWER_SVGS } from 'assets/flowers/flowers';
import ZoomPanCanvas from 'components/ZoomPanCanvas';
import { getPlants, PlantRow } from 'db/api';
import { useState, useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSharedValue, useDerivedValue, withRepeat, withTiming } from 'react-native-reanimated';

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    getPlants().then((plants) => setFlowers(plants));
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

interface FlowerProps {
  flower: PlantRow;
}

const Flower = ({ flower }: FlowerProps) => {
  const flowerImage = useImage(FLOWER_SVGS[flower.flowerName as keyof typeof FLOWER_SVGS].bud.uri);

  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value = withRepeat(withTiming(2, { duration: 2000 }), -1, true);
  }, []);

  const transform = useDerivedValue(() => [{ rotate: ((angle.value - 1) * Math.PI) / 180 }]);

  return (
    <Group transform={transform} origin={{ x: flower.x + 60, y: flower.y + 120 }}>
      <Image image={flowerImage} x={flower.x} y={flower.y} width={120} height={120} />
    </Group>
  );
};

export default GardenScreen;
