import { View, Text, TouchableOpacity, ImageBackground } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'

const Summary = () => {
    const router = useRouter();
    const goNext = () => {
        router.push('../CalendarComponent')
    }

    return (
        <View className="flex-1">
            <ImageBackground
                source={require('../../../assets/summary-page.png')}
                style={{ flex: 1, justifyContent: 'flex-start', alignItems: 'center' }}
                resizeMode="cover"
            >
                <TouchableOpacity
                    onPress={goNext}
                    style={{
                        marginTop: 730,
                        alignSelf: 'flex-end',
                        marginRight: 145,
                        width: 100,
                        backgroundColor: '#FFEFBD',
                        padding: 15,
                        borderWidth: 2,
                        borderRadius: 20,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <Text>Next</Text>
                </TouchableOpacity>
                {/* <Text>Summary of rose, bud, thorn</Text> */}
            </ImageBackground>
        </View>
    )
}

export default Summary
