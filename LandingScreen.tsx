import { ImageBackground, View, Text, TouchableOpacity } from 'react-native';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React from 'react';    
import CalendarComponent from './CalendarComponent';


export default function LandingScreen() {
   
    const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

    return (
        <ImageBackground
            source={require('./assets/rose-animation.gif')}
            style={{ flex: 1, margin: 60 }}
            resizeMode="cover"
        >
            <View className="flex-1 items-center bg-[#F9E9D7]" style={{ marginTop: 620 }}>
                <TouchableOpacity 
                    onPress={() => navigation.navigate('RoseBudThorn')} 
                    style={{ 
                        padding: 10, 
                        backgroundColor: '#749a60', 
                        borderRadius: 50, // Adjust the value for more or less rounding
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <Text className="text-white text-lg">Get started</Text>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    );
}
