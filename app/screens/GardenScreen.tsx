import { Image, Group, useImage, Skia } from '@shopify/react-native-skia';
import { FLOWER_SVGS } from 'assets/flowers/flowers';
import AnimatedEntranceView from 'components/AnimatedEntranceView';
import { TextBanner } from 'components/TextBanner';
import ZoomPanCanvas from 'components/ZoomPanCanvas';
import { getPlants, getUser, PlantRow, UserInfo } from 'db/api';
import { useState, useEffect } from 'react';
import { useWindowDimensions, Text, View, SafeAreaView } from 'react-native';
import { useSharedValue, useDerivedValue, withRepeat, withTiming } from 'react-native-reanimated';

const getTimeOfDay = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

const getDate = () => {
  const now = new Date();
  const month = now.toLocaleString('en-US', { month: 'long' });
  const day = now.getDate();
  const year = now.getFullYear();
  return `${month} ${day}, ${year}`;
};

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  const [user, setUser] = useState<UserInfo | null>(null);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    getPlants().then((plants) => setFlowers(plants));
  }, []);

  useEffect(() => {
    getUser().then((user) => {
      setUser(user);
    });
  }, []);

  const bg = useImage(require('assets/grass.jpg'));
  const bgOversize = 300;

  return (
    <View className="position-relative flex-1">
      <View className="top-safe-offset-6 absolute left-6 z-10 flex flex-col gap-1">
        <AnimatedEntranceView delay={300}>
          <TextBanner variant="lg">
            Good {getTimeOfDay()}, {user?.name}
          </TextBanner>
        </AnimatedEntranceView>
        <AnimatedEntranceView delay={500}>
          <TextBanner variant="sm" className="w-auto self-start">
            {getDate()}
          </TextBanner>
        </AnimatedEntranceView>
      </View>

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
