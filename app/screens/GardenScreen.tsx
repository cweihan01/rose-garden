import { Feather } from '@expo/vector-icons';
import { Image, Group, useImage, Circle, Paint } from '@shopify/react-native-skia';
import AnimatedEntranceView from 'components/AnimatedEntranceView';
import { Flower, Grid, Seed } from 'components/GardenComponents';
import { TextBanner } from 'components/TextBanner';
import ZoomPanCanvas from 'components/ZoomPanCanvas';
import { getPlants, getUser, PlantRow, UserInfo } from 'db/api';
import { useState, useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, Pressable } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useDerivedValue,
  useAnimatedStyle,
  runOnJS,
  useAnimatedReaction,
  clamp,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

// banner shown when no seeds to plant
const GreetingBanner = () => {
  const [user, setUser] = useState<UserInfo | null>(null);
  useEffect(() => {
    getUser().then((user) => {
      setUser(user);
    });
  }, []);
  return (
    <View className="absolute left-6 top-6 z-10 flex flex-col gap-1" pointerEvents="none">
      <AnimatedEntranceView delay={300}>
        <TextBanner variant="lg">
          Good {getTimeOfDay()}, {user?.name}
        </TextBanner>
      </AnimatedEntranceView>
      <AnimatedEntranceView delay={500} className="ml-3">
        <TextBanner variant="sm" className="w-auto self-start">
          {getDate()}
        </TextBanner>
      </AnimatedEntranceView>
    </View>
  );
};

const SeedBanner = () => {
  return (
    <View className="absolute top-6 w-full items-center justify-center" pointerEvents="none">
      <AnimatedEntranceView delay={300} enterFrom="down">
        <TextBanner variant="lg">Plant your seed!</TextBanner>
      </AnimatedEntranceView>
    </View>
  );
};

export type SeedStatus = 'init' | 'moving' | 'planted';

const GardenScreen = () => {
  const [flowers, setFlowers] = useState<PlantRow[]>([]);
  const [seeds, setSeeds] = useState<PlantRow[]>([]);
  const insets = useSafeAreaInsets();

  // shared seed status value for animations
  const seedStatus = useSharedValue<SeedStatus>('init');
  // react state seed status for conditional rendering
  const [seedStatusState, setSeedStatusState] = useState<SeedStatus>('init');
  // syncing between shared value and react state
  useAnimatedReaction(
    () => {
      return seedStatus.value;
    },
    (currentValue, previousValue) => {
      if (currentValue !== previousValue) {
        runOnJS(setSeedStatusState)(currentValue);
      }
    }
  );
  const hasSeeds = seeds.length > 0;

  // fetch plants from the database
  useEffect(() => {
    const fetchPlants = async () => {
      const plants = await getPlants();
      setFlowers(plants.filter((flower) => flower.status !== 'seed'));
      setSeeds(plants.filter((flower) => flower.status === 'seed'));
    };
    fetchPlants();
  }, []);

  const { width, height } = useWindowDimensions();
  const bg = useImage(require('assets/grass.jpg'));
  const bgOversize = 100;

  // initial seed radius
  const initRadius = 40;
  const initX = width / 2;
  const initY = 224;
  const radius = useSharedValue(initRadius);
  // initial position of the seed
  const seedX = useSharedValue(initX);
  const seedY = useSharedValue(initY);

  /***** SEED GESTURE TRACKING ******/
  // animated style for div to follow the seed
  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    top: -radius.value,
    left: -radius.value,
    width: radius.value * 2,
    height: radius.value * 2,
    // backgroundColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ translateX: seedX.value }, { translateY: seedY.value }],
    zIndex: 999,
  }));

  const panGesture = Gesture.Pan().onChange((e) => {
    // completely vibes-based limits on seed/flower placement
    const marginX = 24;
    const minY = 144;
    const maxY = height - 72;

    seedX.value = clamp(seedX.value + e.changeX, marginX, width - marginX);
    seedY.value = clamp(seedY.value + e.changeY, minY, maxY);
    if (seedStatusState === 'init') {
      seedStatus.value = 'moving';
    }
  });

  const tapGesture = Gesture.Tap().onStart(() => {
    if (seedStatusState === 'init') {
      seedStatus.value = 'moving';
    }
  });
  const combinedGesture = Gesture.Simultaneous(panGesture, tapGesture);

  /***** SEED GESTURE TRACKING END ******/

  const seedShadowRadius = useDerivedValue(() => radius.value + 16);

  // plant seed (add to flowers, remove from seeds, update props)
  // need to reset stuff in case of more seeds!
  const handlePlantSeed = (seed: PlantRow) => {
    // TODO: UPDATE DB AS WELL
    if (seeds.length === 0) return;
    seed.status = 'bud';
    seed.x = seedX.value;
    seed.y = seedY.value;
    setSeeds((prev) => prev.slice(1));
    setFlowers((prev) => [...prev, seed].sort((a, b) => a.y - b.y));
    seedStatus.value = 'init';
    seedX.value = initX;
    seedY.value = initY;
  };

  return (
    <View className="relative flex-1">
      {/* animated div that follows the seed */}
      {/* for all non-canvas ui elements */}
      <View
        className="pointer-events-box-none relative z-10 flex size-full"
        style={{ marginTop: insets.top }}>
        {!hasSeeds && <GreetingBanner />}
        {hasSeeds && <SeedBanner />}
        {hasSeeds && seedStatusState === 'moving' && (
          <View className="absolute bottom-32 left-1/2 z-10 translate-x-[-50%]">
            <Pressable
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}
              hitSlop={16}
              onPress={() => {
                handlePlantSeed(seeds[0]);
              }}>
              <Feather
                name="check"
                className="rounded-full border-2 border-textDark bg-background p-4 opacity-90"
                size={32}
                color="rgb( 74,  74,  74)"
              />
            </Pressable>
          </View>
        )}
      </View>
      <ZoomPanCanvas disabled={hasSeeds}>
        <Image
          image={bg}
          x={-bgOversize}
          y={-bgOversize}
          width={width + bgOversize * 2}
          height={height + bgOversize * 2}
          fit="cover"
        />
        {hasSeeds && <Grid visible={seedStatusState === 'moving'} />}
        <Group>
          {flowers.map((flower) => (
            <Flower key={flower.id} flower={flower} />
          ))}
        </Group>
        {hasSeeds && seedStatusState === 'init' && (
          <Circle cx={seedX} cy={seedY} r={seedShadowRadius} color="rgba(251, 249, 236, 0.9)">
            <Paint color="rgb( 74,  74,  74)" style="stroke" strokeWidth={4} />
          </Circle>
        )}
        {hasSeeds && (
          <Seed x={seedX} y={seedY} radius={radius} status={seedStatus} flower={seeds[0]} />
        )}
      </ZoomPanCanvas>
      {/* animated div that follows the seed to detect panning */}
      <GestureDetector gesture={combinedGesture}>
        <Animated.View style={style} hitSlop={36} />
      </GestureDetector>
    </View>
  );
};

export default GardenScreen;
