import { SafeAreaView, View, Text, TouchableOpacity, TextInput } from 'react-native'
import { useRouter } from 'expo-router'
import ClickableTags from './Tags'
import PencilIcon from 'assets/icons/pencil-icon.svg'

const JournalTagTitle = () => {
  const router = useRouter()

  const handlePencilPress = () => {
    router.push('/screens/PickFlower')
  }

  return (
    <SafeAreaView className="flex-1 bg-background px-8">
      {/* Large green circle at the top with small overlapping circle */}
      <View className="self-center mt-10 mb-6 relative">
        <View className="w-60 h-60 bg-primary rounded-full border-2 border-darkBrown" />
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