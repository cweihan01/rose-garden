import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import Iris from 'assets/svg-flowers/iris.svg';
import LilyOfTheValley from 'assets/svg-flowers/lily_of_the_valley.svg';
import Lily from 'assets/svg-flowers/lily.svg';
import Tulip from 'assets/svg-flowers/tulip.svg';
import Rose from 'assets/svg-flowers/rose.svg';

// TypeScript interfaces
interface FlowerProps {
  color?: string;
  size?: number;
  width?: number;
  height?: number;
}

interface FlowerType {
  id: string;
  name: string;
  component: React.ComponentType<FlowerProps>;
}

interface FlowerIconProps {
  flower: FlowerType;
  isSelected: boolean;
}

const PickFlower: React.FC = () => {
  const [selectedFlower, setSelectedFlower] = useState<string>('rose');
  const [selectedColor, setSelectedColor] = useState<string>('#E53E3E');

  const flowers: FlowerType[] = [
    { id: 'rose', name: 'Rose', component: Rose },
    { id: 'tulip', name: 'Tulip', component: Tulip },
    { id: 'lily', name: 'Lily', component: Lily },
    { id: 'lily-of-the-valley', name: 'Lily of the valley', component: LilyOfTheValley },
    { id: 'iris', name: 'Iris', component: Iris },
  ];

  const colors: string[] = [
    '#E53E3E', // Red
    '#FBD38D', // Yellow
    '#48BB78', // Green
    '#4299E1', // Blue
  ];

  const FlowerIcon: React.FC<FlowerIconProps> = ({ flower, isSelected }) => {
    const FlowerComponent = flower.component;
    return (
      <TouchableOpacity
        onPress={() => setSelectedFlower(flower.id)}
        className={`w-16 h-16 rounded-full bg-white border-2 mb-4 justify-center items-center ${
          isSelected ? 'border-darkBrown' : 'border-gray-300'
        }`}
      >
        <FlowerComponent 
          color={isSelected ? selectedColor : '#9CA3AF'} 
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

      <View className="flex-1 flex-row">
        {/* Left Panel - Flower Selection */}
        <View className="w-24 h-[400] bg-primary rounded-[40] mx-4 py-8 items-center self-center">
          <ScrollView showsVerticalScrollIndicator={false}>
            {flowers.map((flower) => (
              <FlowerIcon
                key={flower.id}
                flower={flower}
                isSelected={selectedFlower === flower.id}
              />
            ))}
          </ScrollView>
        </View>

        {/* Center - Main Flower Display */}
        <View className="flex-1 justify-center items-center">
          <SelectedFlowerComponent 
            color={selectedColor} 
            width={280} 
            height={280}
          />
        </View>

        {/* Right Panel - Color Selection */}
        <View className="w-[70] h-[330] bg-white rounded-[50] mx-4 py-8 items-center border-2 border-darkBrown self-center">
          <ScrollView showsVerticalScrollIndicator={false}>
            {colors.map((color, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedColor(color)}
                className={`w-12 h-12 rounded-full mb-4 border-2 ${
                  selectedColor === color ? 'border-darkBrown' : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            
            {/* Add more colors button */}
            <TouchableOpacity className="w-12 h-12 rounded-full border-2 border-gray-300 justify-center items-center bg-gray-100">
              <Text className="text-2xl text-gray-600">+</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default PickFlower;