import { useRouter, useLocalSearchParams } from 'expo-router';
import usePathStore from '../PathStore';
import { View, Text, TextInput, TouchableOpacity, Image, TouchableWithoutFeedback, Keyboard} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import AntDesign from '@expo/vector-icons/AntDesign';
import GestureRecognizer from 'react-native-swipe-gestures';

export default function BudEntry() {
    const router = useRouter();
    const { entryName } = useLocalSearchParams();
    const { journalData, setJournalData, selectedPages, currentIndex, setCurrentIndex } = usePathStore();
    const [inputValue, setInputValue] = useState('');
    const [text, setText] = useState(journalData.bud || '');


    const goNext = () => {
        if (currentIndex < selectedPages.length - 1) {
            setJournalData({ bud: text });
            console.log("Bud", currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex + 1]}`);
            setCurrentIndex(currentIndex + 1);
        } else {
            setJournalData({ bud: text });
            router.replace('/screens/Rose-Bud-Thorn/Summary'); // End of flow
        }
    };

    const goBack = () => {
        if (currentIndex > 0) {
            setJournalData({ bud: text });
            setCurrentIndex(currentIndex - 1);
            console.log(currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex - 1]}`);
        } else {
            setJournalData({ bud: text });
            router.back(); // Go back to selection screen
        }
    };

    const goSelect = () => {
        router.replace(`../RoseBudThorn`);
    }

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1 justify-center" style={{ backgroundColor: '#FFFCED' }}>
            <View
                className="items-center"
                style={{
                    position: 'absolute',
                    top: 100,
                    left: 0,
                    right: 0,
                }}
            >

                <TouchableOpacity onPress={goSelect} style={{ position: 'absolute', top: -30, left: 30 }}>
                    <AntDesign name="left" size={40} color="#CDA68C" />
                </TouchableOpacity>


                <View style={{ width: 200, height: 200, justifyContent: 'center', alignItems: 'center', position: 'relative', marginTop: -10, marginBottom: 5 }}>

                    <Image
                        source={require('../../../assets/bud-circle.png')}
                        style={{ width: 180, height: 180, position: 'absolute' }}
                        resizeMode="contain"
                    />
                    <Image
                        source={require('../../../assets/bud-write-icon.png')}
                        style={{ width: 100, height: 100, position: 'absolute', top: 40 }}
                        resizeMode="contain"
                    />
                </View>
                <Text style={{ fontFamily: 'Fredoka', fontSize: 20, color: '#471718', textAlign: 'center' }}>What's something you're looking{'\n'} forward to?</Text>
                <TextInput
                    style={{
                        fontFamily: 'Fredoka',
                        fontSize: 18,
                        color: '#471718',
                        marginTop: 20,
                        marginBottom: 20,
                        borderColor: '#471718',
                        borderWidth: 2,
                        borderRadius: 12,
                        width: 300,
                        height: 150,
                        backgroundColor: '#FFFCF6',
                        textAlignVertical: 'top',
                        padding: 10,
                    }}
                    value={text}
                    onChangeText={setText}
                    placeholder="Type here"
                    multiline
                    numberOfLines={5}
                />
                <TouchableOpacity onPress={goNext}><Text>Next</Text></TouchableOpacity>
                <TouchableOpacity onPress={goBack}><Text>Back</Text></TouchableOpacity>
            </View>

        </View>
        </TouchableWithoutFeedback>
    );
}

