import { ImageBackground, View, Text, TouchableOpacity } from 'react-native';
import React from 'react';    
import CalendarComponent from './CalendarComponent';
import { useRouter } from 'expo-router';


export default function LandingScreen() {
   
    const router = useRouter();

    return (
        <ImageBackground
            source={require('assets/rose-animation.gif')}
            style={{ flex: 1, margin: 60 }}
            resizeMode="cover"
        >
            <View className="flex-1 items-center bg-[#F9E9D7]" style={{ marginTop: 620 }}>
                <TouchableOpacity 
                    onPress={() => router.push('/screens/RoseBudThorn')} 
                    className="px-3 py-2.5 bg-[#749a60] rounded-full items-center justify-center"
                >
                    <Text className="text-white text-lg">Get started</Text>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    );
}