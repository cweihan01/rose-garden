import { SafeAreaView, View, Text, TouchableOpacity, TextInput } from 'react-native'
import ClickableTags from './Tags'

const JournalTagTitle = () => {
  return (
    <SafeAreaView className="flex-1 bg-background px-8">
      {/* Large green circle at the top */}
      <View className="w-60 h-60 bg-primary rounded-full self-center mt-10 mb-6 border-2 border-darkBrown" />
      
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