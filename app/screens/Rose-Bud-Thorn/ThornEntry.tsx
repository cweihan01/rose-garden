import { useRouter, useLocalSearchParams } from 'expo-router';
import usePathStore from '../PathStore';
import { View, Text, TextInput, TouchableOpacity, Image, TouchableWithoutFeedback, Keyboard} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import GestureRecognizer from 'react-native-swipe-gestures';

export default function ThornEntry() {
    const router = useRouter();
    const { journalData, setJournalData, selectedPages, currentIndex, setCurrentIndex } = usePathStore();
    const [text, setText] = useState(journalData.thorn || '');

    const goNext = () => {
        if (currentIndex < selectedPages.length - 1) {
            setJournalData({ thorn: text });
            console.log("Thorn", currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex + 1]}`);
            setCurrentIndex(currentIndex + 1);
        } else {
            setJournalData({ thorn: text });
            router.replace('/screens/Rose-Bud-Thorn/Summary'); // End of flow
        }
    };

    const goBack = () => {
        if (currentIndex > 0) {
            setJournalData({ thorn: text });
            setCurrentIndex(currentIndex - 1);
            console.log(currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex - 1]}`);
        } else {
            setJournalData({ thorn: text });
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
                <View style={{ width: 200, height: 200, justifyContent: 'center', alignItems: 'center', position: 'relative', marginTop: -10, marginBottom: 5 }}>

                    <Image
                        source={require('../../../assets/thorn-circle.png')}
                        style={{ width: 180, height: 180, position: 'absolute' }}
                        resizeMode="contain"
                    />
                    <Image
                        source={require('../../../assets/thorn-write-icon.png')}
                        style={{ width: 145, height: 145, position: 'absolute', top: 20 }}
                        resizeMode="contain"
                    />
                </View>
                <Text style={{ fontFamily: 'Fredoka', fontSize: 20, fontWeight: 500, color: '#471718' }}>What didn't go well?</Text>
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
                <View style={{ flexDirection: 'row', gap: 16 }}>
                        <TouchableOpacity
                            onPress={goBack}
                            style={{
                                backgroundColor: '#FFEFBD',
                                paddingVertical: 10,
                                paddingHorizontal: 24,
                                width: 120,
                                borderRadius: 999,
                                borderWidth: 2,
                                borderColor: '#471718',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                            <Text
                                style={{
                                    color: '#471718',
                                    fontSize: 18,
                                    fontFamily: 'Fredoka',
                                    fontWeight: '500',
                                }}>
                                Back
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={goNext}
                            style={{
                                backgroundColor: '#FFEFBD',
                                paddingVertical: 10,
                                paddingHorizontal: 24,
                                width: 120,
                                borderRadius: 999,
                                borderWidth: 2,
                                borderColor: '#471718',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                            <Text
                                style={{
                                    color: '#471718',
                                    fontSize: 18,
                                    fontFamily: 'Fredoka',
                                    fontWeight: '500',
                                }}>
                                Next
                            </Text>
                        </TouchableOpacity>
                    </View>
            </View>
        </View>
        </TouchableWithoutFeedback>
    );
}

