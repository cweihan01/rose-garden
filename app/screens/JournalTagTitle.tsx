import { useState, useEffect, use } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import PencilIcon from 'assets/icons/pencil-icon.svg';

// Import all flower components
import Iris from 'assets/svg-flowers/IrisComponent';
import LilyOfTheValley from 'assets/svg-flowers/Lily_Of_The_Valley_Component';
import Lily from 'assets/svg-flowers/LilyComponent';
import Tulip from 'assets/svg-flowers/TulipComponent';
import Rose from 'assets/svg-flowers/RoseComponent';
import { addJournalEntry, logJournalEntry } from 'db/api';
import usePathStore from './PathStore';
import ClickableTags from './Tags';

// Add the FlowerId type
type FlowerId = 'rose' | 'tulip' | 'lily' | 'lily-of-the-valley' | 'iris';

const JournalTagTitle = () => {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { journalData } = usePathStore();
  const [title, setTitle] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Default colors for each flower type
  const defaultFlowerColors: Record<FlowerId, string> = {
    rose: '#DA4757',
    tulip: '#F18C9A',
    lily: '#FFE19F',
    'lily-of-the-valley': '#FFFFFF',
    iris: '#5476AF'
  };

  // State for selected flower - use proper typing and default values
  const [selectedFlower, setSelectedFlower] = useState<FlowerId>('rose');
  const [selectedColor, setSelectedColor] = useState<string>(defaultFlowerColors.rose);

  // Flower mapping - properly typed
  const flowerComponents: Record<FlowerId, React.ComponentType<any>> = {
    rose: Rose,
    tulip: Tulip,
    lily: Lily,
    'lily-of-the-valley': LilyOfTheValley,
    iris: Iris,
  };

  // Update flower when returning from picker
  useEffect(() => {
    if (params.flowerType) {
      const flowerType = params.flowerType as FlowerId;
      setSelectedFlower(flowerType);
      
      // If no color is provided, use the default color for this flower
      if (params.flowerColor) {
        setSelectedColor(params.flowerColor as string);
      } else {
        setSelectedColor(defaultFlowerColors[flowerType]);
      }
    }
  }, [params]);

  /** When 'Go Next' clicked, save entry */
  const goNext = async () => {
    try {
      const journalEntryId = await addJournalEntry(
        title,
        journalData.rose,
        journalData.bud,
        journalData.thorn,
        selectedTags,
      );

      await logJournalEntry(journalEntryId);

      // Continue to next step after saving
      router.push('./GardenScreen'); // or whatever your goNext logic is
    } catch (e) {
      console.error('Failed to update journal:', e);
      // Optionally show an error UI
    }
  };

  const handlePencilPress = () => {
    router.push({
      pathname: '/screens/PickFlower',
      params: {
        currentFlower: selectedFlower,
        currentColor: selectedColor,
      },
    });
  };

  const SelectedFlowerComponent = flowerComponents[selectedFlower];

  return (
    <SafeAreaView className="flex-1 bg-background px-8">
      {/* Large green circle at the top with small overlapping circle */}
      <View className="relative mb-6 mt-10 self-center">
        <View className="h-60 w-60 rounded-full border-2 border-darkBrown bg-primary">
          <SelectedFlowerComponent width={200} height={200} color={selectedColor} />
        </View>
        <TouchableOpacity
          className="w-13 h-13 absolute bottom-0 right-2 rounded-full"
          onPress={handlePencilPress}>
          <PencilIcon width={50} height={50} />
        </TouchableOpacity>
      </View>

      <View className="items-center">
        <View className="w-[300px]">
          <Text
            className="mb-2 text-left font-semibold text-darkBrown"
            style={{ fontFamily: 'Fredoka' }}>
            Title
          </Text>
          <TextInput
            className="mb-4 h-10 w-full rounded-[15] border-2 border-darkBrown bg-white px-4 py-2 font-medium text-darkBrown"
            style={{ fontFamily: 'Fredoka' }}
            placeholder="(Optional)"
            onChange={(e) => setTitle(e.nativeEvent.text)}
          />

          <Text
            className="mb-2 text-left font-semibold text-darkBrown"
            style={{ fontFamily: 'Fredoka' }}>
            Tags
          </Text>
          <ClickableTags setSelectedTags={setSelectedTags} />
        </View>

        <TouchableOpacity
          className="bg-yellow rounded-[15] border-2 border-darkBrown px-10 py-3"
          onPress={goNext}>
          <Text
            className="font-semibold text-black text-darkBrown"
            style={{ fontFamily: 'Fredoka' }}>
            Plant!
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default JournalTagTitle;