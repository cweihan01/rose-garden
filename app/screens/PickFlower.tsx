import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView, Animated } from 'react-native';
import ColorPicker from 'react-native-wheel-color-picker';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter, useLocalSearchParams } from 'expo-router';

// flowers
// import Iris from 'assets/svg-flowers/iris.svg';
import Iris from 'assets/svg-flowers/IrisComponent';
import LilyOfTheValley from 'assets/svg-flowers/Lily_Of_The_Valley_Component';
import Lily from 'assets/svg-flowers/LilyComponent';
import Tulip from 'assets/svg-flowers/TulipComponent';
import Rose from 'assets/svg-flowers/RoseComponent';

// TypeScript interfaces
interface FlowerProps {
  color?: string;
  size?: number;
  width?: number;
  height?: number;
}

interface FlowerType {
  id: FlowerId; 
  name: string;
  component: React.ComponentType<FlowerProps>;
}

interface FlowerIconProps {
  flower: FlowerType;
  isSelected: boolean;
  savedColor: string;
}

interface FlowerColors {
  [key: string]: string;
}

type FlowerId = 'rose' | 'tulip' | 'lily' | 'lily-of-the-valley' | 'iris';

const PickFlower: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [showColorWheel, setShowColorWheel] = useState(false);

  const [selectedFlower, setSelectedFlower] = useState<string>(
    (params.currentFlower as string) || 'rose'
  );

 const defaultFlowerColors: Record<FlowerId, string> = {
  rose: '#DA4757',
  tulip: '#F18C9A',
  lily: '#FFE19F',
  'lily-of-the-valley': '#FFFFFF',
  iris: '#5476AF'
};

  // Initialize flower colors with default colors for each flower type
  const [flowerColors, setFlowerColors] = useState<FlowerColors>(defaultFlowerColors);


  const [selectedColor, setSelectedColor] = useState<string>(
    (params.currentColor as string) || flowerColors[selectedFlower] || '#DA4757'
  );

  const saveFlowerData = () => {
    // Save the current color for the selected flower
    const updatedFlowerColors = {
      ...flowerColors,
      [selectedFlower]: selectedColor
    };
    setFlowerColors(updatedFlowerColors);

    // Save the current selections and navigate back
    router.push({
      pathname: '/screens/JournalTagTitle',
      params: {
        flowerType: selectedFlower,
        flowerColor: selectedColor
      }
    });
  };

  const handleFlowerSelection = (flowerId: FlowerId) => {
    // Save current color for the previously selected flower
    setFlowerColors(prev => ({
      ...prev,
      [selectedFlower]: selectedColor
    }));

    // Switch to new flower and load its saved color
    setSelectedFlower(flowerId);
    setSelectedColor(flowerColors[flowerId] || defaultFlowerColors[flowerId]);
    setShowColorWheel(false); // Close color wheel when switching flowers
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    // Update the flower's color in real-time
    setFlowerColors(prev => ({
      ...prev,
      [selectedFlower]: color
    }));
  };

  const handlePresetColorSelection = (color: string) => {
    setSelectedColor(color);
    setFlowerColors(prev => ({
      ...prev,
      [selectedFlower]: color
    }));
    setShowColorWheel(false);
  };

  const flowers: FlowerType[] = [
    { id: 'rose', name: 'Rose', component: Rose },
    { id: 'tulip', name: 'Tulip', component: Tulip },
    { id: 'lily', name: 'Lily', component: Lily },
    { id: 'lily-of-the-valley', name: 'Lily of the valley', component: LilyOfTheValley },
    { id: 'iris', name: 'Iris', component: Iris },
  ];

  const colors: string[] = [
    '#FFD993', // Yellow
    '#FFC1DA', // Pink
    '#C7BDFF', // Purple
    '#8DC5E8', // Blue
  ];

  const FlowerIcon: React.FC<FlowerIconProps> = ({ flower, isSelected, savedColor }) => {
    const FlowerComponent = flower.component;
    return (
      <TouchableOpacity
        onPress={() => handleFlowerSelection(flower.id)}
        className={`w-16 h-16 rounded-full bg-white border-2 mb-4 justify-center items-center ${isSelected ? 'border-darkBrown' : 'border-gray-300'
          }`}
      >
        <FlowerComponent
          color={savedColor}
          width={40}
          height={40}
        />
      </TouchableOpacity>
    );
  };

  const selectedFlowerData = flowers.find(f => f.id === selectedFlower);
  const SelectedFlowerComponent = selectedFlowerData?.component || Rose;

  return (
    <SafeAreaView className="flex-1 bg-[#FFFCED]">
      <View className="flex-1">
        <View className="flex-1 flex-row">
          {/* Left Panel - Flower Selection */}
          <View className="w-24 h-[400] bg-primary rounded-[40] mx-4 py-8 items-center self-center">
            <ScrollView showsVerticalScrollIndicator={false}>
              {flowers.map((flower) => (
                <FlowerIcon
                  key={flower.id}
                  flower={flower}
                  isSelected={selectedFlower === flower.id}
                  savedColor={flowerColors[flower.id] || '#DA4757'}
                />
              ))}
            </ScrollView>
          </View>

          {/* Center - Main Flower Display */}
          <View className="flex-1 justify-center items-center">
            <SelectedFlowerComponent
              color={selectedColor}
              width={showColorWheel ? 280: 280}
              height={showColorWheel ? 280 : 280}
            />
          </View>

          {/* Right Panel - Color Selection & Color Wheel */}
          <View className="relative">
            {/* Color Wheel Overlay */}
            {showColorWheel && (
              <View className="absolute right-0 z-10 mr-2">
                <View
                  className="bg-white rounded-2xl p-4 border-2 border-darkBrown shadow-lg"
                  style={{ width: 200, height: 310, marginTop: 420, marginRight: 0 }}
                >
                  <ColorPicker
                    color={selectedColor}
                    onColorChange={handleColorChange}
                    thumbSize={25}
                    noSnap={true}
                    row={false}
                    swatches={false}
                    sliderHidden={true}
                  />
                  <TouchableOpacity
                    className="mt-4 py-2 px-4 bg-yellow border-2 border-darkBrown rounded-xl items-center"
                    onPress={() => setShowColorWheel(false)}
                  >
                    <Text
                      className="text-darkBrown font-bold text-sm"
                      style={{ fontFamily: 'Fredoka' }} 
                    >
                      Done
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Color Selection Panel */}
            <View className="w-[70] h-[330] bg-white rounded-[50] mx-4 py-8 items-center mt-40 border-2 border-darkBrown self-center">
              <ScrollView showsVerticalScrollIndicator={false}>
                {colors.map((color, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handlePresetColorSelection(color)}
                    className={`w-12 h-12 rounded-full mb-4 border-2 ${selectedColor === color ? 'border-darkBrown' : 'border-gray-300'
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}

                {/* Add more colors button - shows selected color */}
                <TouchableOpacity
                  onPress={() => setShowColorWheel(true)}
                  className={`w-12 h-12 rounded-full border-2 justify-center items-center mb-4 ${showColorWheel ? 'border-darkBrown' : 'border-gray-300'
                    }`}
                  style={{ 
                    backgroundColor: selectedColor
                  }}
                >
                  <Text className="text-2xl text-white">
                    {showColorWheel ? '◉' : '+'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </View>

        {/* Submit Button at Bottom */}
        <View className="px-4 pb-5 pt-4 w-40 self-center">
          <TouchableOpacity
            className="bg-yellow border-2 border-darkBrown rounded-[15] py-4 mb-5 items-center"
            onPress={saveFlowerData}
          >
            <Text className="text-darkBrown font-bold text-[15px]" style={{ fontFamily: 'Fredoka' }}>
              Save
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default PickFlower;