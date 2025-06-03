import { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, TextInput } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import ClickableTags from './Tags'
import PencilIcon from 'assets/icons/pencil-icon.svg'

// Import all flower components
import Iris from 'assets/svg-flowers/IrisComponent'
import LilyOfTheValley from 'assets/svg-flowers/Lily_Of_The_Valley_Component'
import Lily from 'assets/svg-flowers/LilyComponent'
import Tulip from 'assets/svg-flowers/TulipComponent'
import Rose from 'assets/svg-flowers/RoseComponent'

const JournalTagTitle = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // State for selected flower
  const [selectedFlower, setSelectedFlower] = useState('rose')
  const [selectedColor, setSelectedColor] = useState('#B7D798')

  // Flower mapping
  const flowerComponents = {
    rose: Rose,
    tulip: Tulip,
    lily: Lily,
    'lily-of-the-valley': LilyOfTheValley,
    iris: Iris,
  }

  // Update flower when returning from picker
  useEffect(() => {
    if (params.flowerType) {
      setSelectedFlower(params.flowerType as string)
    }
    if (params.flowerColor) {
      setSelectedColor(params.flowerColor as string)
    }
  }, [params])

  const handlePencilPress = () => {
    router.push({
      pathname: '/screens/PickFlower',
      params: { 
        currentFlower: selectedFlower,
        currentColor: selectedColor 
      }
    })
  }

  const SelectedFlowerComponent = flowerComponents[selectedFlower as keyof typeof flowerComponents] || Rose

  return (
    <SafeAreaView className="flex-1 bg-background px-8">
      {/* Large green circle at the top with small overlapping circle */}
      <View className="self-center mt-10 mb-6 relative">
        <View className="w-60 h-60 bg-primary rounded-full border-2 border-darkBrown">
          <SelectedFlowerComponent
            width={200}
            height={200}
            color={selectedColor}
          />
        </View>
        <TouchableOpacity 
          className="absolute bottom-0 right-2 w-13 h-13 rounded-full"
          onPress={handlePencilPress}
        >
          <PencilIcon
            width={50}
            height={50}
          />
        </TouchableOpacity>
      </View>
      
      <View className="items-center">
        <View className="w-[300px]">
          <Text className="font-semibold text-darkBrown text-left mb-2" style={{ fontFamily: 'Fredoka' }}>Title</Text>
          <TextInput 
            className="w-full h-10 bg-white text-darkBrown font-medium border-2 border-darkBrown rounded-[15] px-4 py-2 mb-4"
            style={{ fontFamily: 'Fredoka' }}
            placeholder="(Optional)"
          />
          
          <Text className="font-semibold text-darkBrown text-left mb-2" style={{ fontFamily: 'Fredoka' }}>Tags</Text>
          <ClickableTags/>
        </View>
        
        <TouchableOpacity className="bg-yellow border-2 border-darkBrown rounded-[15] px-10 py-3">
          <Text className="text-black font-semibold text-darkBrown" style={{ fontFamily: 'Fredoka' }}>Plant!</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default JournalTagTitle