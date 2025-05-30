import { Ionicons } from '@expo/vector-icons';
import { Image, Group, useImage } from '@shopify/react-native-skia';
import AnimatedEntranceView from 'components/AnimatedEntranceView';
import { Flower, Grid, Seed } from 'components/GardenComponents';
import { TextBanner } from 'components/TextBanner';
import ZoomPanCanvas from 'components/ZoomPanCanvas';
import CalendarButton from 'components/iconButtons/CalendarButton';
import ProfileButton from 'components/iconButtons/ProfileButton';
import { getPlants, getUser, PlantRow, updateFlowerStatus, UserInfo } from 'db/api';
import { router, Stack } from 'expo-router';
import { useState, useEffect } from 'react';
import { TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSharedValue, runOnJS, useAnimatedReaction } from 'react-native-reanimated';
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
const GreetingBanner = ({ show }: { show: boolean }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  useEffect(() => {
    getUser().then((user) => {
      setUser(user);
    });
  }, []);
  return (
    <View className="absolute left-6 top-16 z-10 flex flex-col gap-1" pointerEvents="none">
      <AnimatedEntranceView entranceDelay={300} show={show}>
        <TextBanner variant="lg">
          Good {getTimeOfDay()}, {user?.name}
        </TextBanner>
      </AnimatedEntranceView>
      <AnimatedEntranceView entranceDelay={500} className="ml-3" show={show}>
        <TextBanner variant="sm" className="w-auto self-start">
          {getDate()}
        </TextBanner>
      </AnimatedEntranceView>
    </View>
  );
};

const SeedBanner = ({ show }: { show: boolean }) => {
  return (
    <View className="absolute top-16 w-full items-center justify-center" pointerEvents="none">
      <AnimatedEntranceView entranceDelay={300} enterFrom="down" show={show}>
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

  // const navigation = useNavigation();

  // useLayoutEffect(() => {
  //   setTimeout(() => {
  //     navigation.setOptions({
  //       headerRight: () => <CalendarButton />,
  //     });
  //   }, 1000);
  // }, [navigation]);

  // fetch plants from the database
  useEffect(() => {
    const fetchPlants = async () => {
      const plants = await getPlants();
      setFlowers(plants.filter((flower) => flower.status !== 'seed'));
      setSeeds(plants.filter((flower) => flower.status === 'seed'));
    };
    fetchPlants();
  }, []);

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

  const { width, height } = useWindowDimensions();
  const bg = useImage(require('assets/grass.jpg'));
  const bgOversize = 100;

  const initX = width / 2;
  const initY = 264;
  // initial position of the seed
  const seedX = useSharedValue(initX);
  const seedY = useSharedValue(initY);

  // const seedShadowRadius = useDerivedValue(() => radius.value + 16);

  // plant seed (add to flowers, remove from seeds, update props)
  // need to reset stuff in case of more seeds!
  const handlePlantSeed = (seed: PlantRow) => {
    // update db
    updateFlowerStatus(seed.id, 'bud');

    // update local state
    if (seeds.length === 0) return;
    seed.status = 'bud';
    seed.x = seedX.value;
    seed.y = seedY.value;
    setSeeds((prev) => prev.slice(1));
    setFlowers((prev) => [...prev, seed].sort((a, b) => a.y - b.y));
    // timeout prevents seed from flickering back to initial position before disappearing
    setTimeout(() => {
      seedStatus.value = 'init';
      seedX.value = initX;
      seedY.value = initY;
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex flex-row justify-end">
              <ProfileButton />
              <CalendarButton />
            </View>
          ),
        }}
      />
      <View className="pointer-events-box-none relative flex-1">
        {/* for all non-canvas ui elements */}
        <View
          className="pointer-events-box-none relative z-10 flex size-full"
          style={{ marginTop: insets.top, marginBottom: insets.bottom }}>
          <GreetingBanner show={!hasSeeds} />
          <SeedBanner show={hasSeeds} />
          {hasSeeds && seedStatusState === 'moving' && (
            <TouchableOpacity
              className="border-darkBrown absolute bottom-32 left-1/2 z-10 translate-x-[-50%] rounded-full border-2 bg-background p-4 opacity-90"
              hitSlop={16}
              onPress={() => {
                handlePlantSeed(seeds[0]);
              }}>
              <Ionicons name="checkmark-outline" size={32} color="rgb(71, 23, 24)" />
            </TouchableOpacity>
          )}
          {!hasSeeds && (
            <TouchableOpacity
              // right-4 matches indentation of navbar buttons
              // right-6 matches indentation of GreetingBanner and looks better imo
              className="border-darkBrown absolute bottom-32 right-6 z-10 rounded-full border-2 bg-background p-4 opacity-90"
              hitSlop={16}
              onPress={() => {
                router.push('/screens/RoseBudThorn');
              }}>
              <Ionicons name="add-outline" size={32} color="rgb(71, 23, 24)" />
            </TouchableOpacity>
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
          <Grid visible={seedStatusState === 'moving'} />
          <Group>
            {flowers.map((flower) => (
              <Flower key={flower.id} flower={flower} />
            ))}
          </Group>
          {hasSeeds && <Seed x={seedX} y={seedY} status={seedStatus} />}
        </ZoomPanCanvas>
      </View>
    </>
  );
};

export default GardenScreen;
