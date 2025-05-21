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
                    className="py-4 px-6 w-[100px] bg-[#FFEFBD] rounded-full border-[1.5px] border-[#471718] items-center justify-center"
                    onPress={() => {
                        if (selectedPages.length > 0) {
                            const currentIndex = 0; // Get the current index or default to 0
                            const nextPage = selectedPages[currentIndex]; // Get the page at the current index
                            router.push(`/screens/Rose-Bud-Thorn/${nextPage}`); // Navigate to the current page
                        } else {
                            alert('Please select at least one option.');
                        }
                    }}
                >
                    <Text className="text-[#471718] text-xl" style={{ fontFamily: 'Fredoka' }}>Next</Text>
                </TouchableOpacity>
            </View>

            <View style={{ position: 'absolute', bottom: 50, left: 320, width: '100%' }}>
                <TouchableOpacity
                    onPress={() =>
                        router.push('/screens/CalendarComponent')
                    }
                >
                    <Text className="text-[#471718] text-xl" style={{ fontFamily: 'Fredoka' }}>Skip</Text>
                </TouchableOpacity>
            </View>

            <View className="flex-1 items-center" style={{ position: 'absolute', top: 120, width: '100%' }}>
                <Text className="text-xl" style={{ fontFamily: 'Fredoka' }}>
                    Good Evening! {'\n'}What would you like to journal about today?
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
        width: 150,
        height: 150,
        borderRadius: 70,
        borderWidth: 8,
        borderColor: '#FFEFBD',
    },
    firstButton: {
        position: 'absolute',
        top: 220,
        left: 120,
    },
    secondButton: {
        position: 'absolute',
        top: 390,
        left: 120,
    },
    thirdButton: {
        position: 'absolute',
        top: 560,
        left: 120,
    },
    overlayImage: {
        position: 'absolute',
        top: 200,
        left: 100,
        right: 0,
        bottom: 0,
        resizeMode: 'contain', // Adjust as needed
    },
});
