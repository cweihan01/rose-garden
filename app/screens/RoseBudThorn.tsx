import usePathStore from './PathStore';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';

import { View, Text, Image, ImageBackground, TouchableOpacity, StyleSheet } from 'react-native'

export default function RoseBudThorn() {
    const { clearJournalEntry, selectedPages, addPage, removePage } = usePathStore(); // Access Zustand store
    const router = useRouter();

    // Helper to map selectedPages to buttonColors
    const getInitialButtonColors = () => ({
        firstButton: selectedPages.includes('RoseEntry') ? '#FFEFBD' : 'transparent',
        secondButton: selectedPages.includes('BudEntry') ? '#FFEFBD' : 'transparent',
        thirdButton: selectedPages.includes('ThornEntry') ? '#FFEFBD' : 'transparent',
    });

    const [buttonColors, setButtonColors] = useState(getInitialButtonColors());

    // Keep buttonColors in sync with selectedPages
    useEffect(() => {
        setButtonColors(getInitialButtonColors());
    }, [selectedPages]);

    const handlePress = (button: 'firstButton' | 'secondButton' | 'thirdButton', page: string) => {
        setButtonColors((prevColors) => ({
            ...prevColors,
            [button]: prevColors[button] === 'transparent' ? '#FFEFBD' : 'transparent',
        }));

        if (selectedPages.includes(page)) {
            removePage(page); // Remove page from Zustand store
            console.log('remove pages');

            // also clear the corresponding journal entry
            if (page === 'RoseEntry') clearJournalEntry('rose');
            if (page === 'BudEntry') clearJournalEntry('bud');
            if (page === 'ThornEntry') clearJournalEntry('thorn');

        } else {
            addPage(page); // Add page to Zustand store
            console.log('add pages');
        }

        console.log('Selected Pages:', usePathStore.getState().selectedPages); // Log the updated selected pages
    };

    return (
        <ImageBackground
            source={require('assets/background.png')}
            style={{ flex: 1, margin: 0 }}
            resizeMode="cover"
        >
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.circleButton, styles.firstButton, { backgroundColor: buttonColors.firstButton }]}
                    onPress={() => handlePress('firstButton', 'RoseEntry')}
                />
                <TouchableOpacity
                    style={[styles.circleButton, styles.secondButton, { backgroundColor: buttonColors.secondButton }]}
                    onPress={() => handlePress('secondButton', 'BudEntry')}
                />
                <TouchableOpacity
                    style={[styles.circleButton, styles.thirdButton, { backgroundColor: buttonColors.thirdButton }]}
                    onPress={() => handlePress('thirdButton', 'ThornEntry')}
                />
            </View>

            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Image
                    source={require('assets/rose-transparent.png')} // Replace with your image path
                    style={styles.overlayImage}
                />
            </View>

            <View style={{ position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' }}>
                <TouchableOpacity
                    onPress={() => {
                        if (selectedPages.length > 0) {
                            const currentIndex = 0;
                            const nextPage = selectedPages[currentIndex];
                            router.push(`/screens/Rose-Bud-Thorn/${nextPage}`);
                        } else {
                            alert('Please select at least one option.');
                        }
                    }}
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
                        marginBottom: 5,
                    }}
                >
                    <Text
                        style={{
                            color: '#471718',
                            fontSize: 18,
                            fontFamily: 'Fredoka',
                            fontWeight: '600',
                        }}
                    >
                        Next
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={{ position: 'absolute', bottom: 50, left: 320, width: '100%' }}>
                <TouchableOpacity
                    onPress={() =>
                        router.push('/screens/CalendarComponent')
                    }
                >
                    <Text style={{ fontFamily: 'Fredoka', color: '#471718', fontSize: 18 }}>Skip</Text>
                </TouchableOpacity>
            </View>

            <View className="flex-1 items-center" style={{ position: 'absolute', top: 100, width: '100%'}}>
                <Text style={{ fontFamily: 'Fredoka', textAlign: 'center', fontSize: 24, color: '#471718'}}>
                    Good Evening! {'\n'}What would you like to {'\n'}journal about today?
                </Text>
            </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    buttonContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    circleButton: {
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 8,
        borderColor: '#FFEFBD',
    },
    firstButton: {
        position: 'absolute',
        width: 180,
        height: 180,
        borderRadius: 90,
        top: 210,
        left: 99,
    },
    secondButton: {
        position: 'absolute',
        top: 415,
        left: 115,
        width: 140,
        height: 140,
        borderRadius: 80,
    },
    thirdButton: {
        position: 'absolute',
        width: 130,
        height: 130,
        borderRadius: 90,
        top: 570,
        left: 120,
    },
    overlayImage: {
        position: 'absolute',
        top: -21,
        left: 105,
        right: 0,
        resizeMode: 'contain', // Adjust as needed
        width: 160, // set a specific width
        height: 1000, // set a specific height
    },
});
