// import { View, Text, Image, ImageBackground, TouchableOpacity, StyleSheet } from 'react-native'
// import React, { useState } from 'react'
// import { useRouter } from 'expo-router'

// const RoseBudThorn = () => {
//     const [buttonColors, setButtonColors] = useState({
//         firstButton: 'transparent',
//         secondButton: 'transparent',
//         thirdButton: 'transparent',
//     })

//     const [selectedPages, setSelectedPages] = useState<string[]>([]);
//     const router = useRouter();

//     const handlePress = (button: 'firstButton' | 'secondButton' | 'thirdButton', page: string) => {
//         setButtonColors((prevColors) => ({
//             ...prevColors,
//             [button]: prevColors[button] === 'transparent' ? '#FFEFBD' : 'transparent',
//         }))

//         setSelectedPages((prevPages = []) => {
//             const updatedPages = prevPages.includes(page)
//             ? prevPages.filter((p) => p !== page) // Remove page if already selected
//             : [...prevPages, page] // Add page if not selected

//             console.log('Selected Pages:', updatedPages) // Log the updated selected pages
//             return updatedPages
//         })
//     }

//     return (
//         <ImageBackground
//             source={require('assets/background.png')}
//             style={{ flex: 1, margin: 0 }}
//             resizeMode="cover"
//         >

//             <View style={styles.buttonContainer}>
//                 <TouchableOpacity
//                     style={[styles.circleButton, styles.firstButton, { backgroundColor: buttonColors.firstButton }]}
//                     onPress={() => handlePress('firstButton', 'rosePage')}
//                 />
//                 <TouchableOpacity
//                     style={[styles.circleButton, styles.secondButton, { backgroundColor: buttonColors.secondButton }]}
//                     onPress={() => handlePress('secondButton', 'budPage')}
//                 />
//                 <TouchableOpacity
//                     style={[styles.circleButton, styles.thirdButton, { backgroundColor: buttonColors.thirdButton }]}
//                     onPress={() => handlePress('thirdButton', 'thornPage')}
//                 />
//             </View>

//             <View pointerEvents="none" style={StyleSheet.absoluteFill}>
//                 <Image
//                     source={require('assets/rose-transparent.png')} // Replace with your image path
//                     style={styles.overlayImage}
//                 />
//             </View>

//             <View style={{ position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' }}>
//                 <TouchableOpacity 
//                     className="py-4 px-6 w-[100px] bg-[#FFEFBD] rounded-full border-[1.5px] border-[#471718] items-center justify-center"
//                     onPress={() => {
//                         router.push('/screens/RoseBudThornPages');
//                     }}
//                 >
//                     <Text className="text-[#471718] text-xl">Next</Text>
//                 </TouchableOpacity>
//             </View>

//             <View style={{ position: 'absolute', bottom: 50, left: 320, width: '100%'}}>
//                 <TouchableOpacity onPress={() => router.push('/screens/JournalEntry', { date: new Date().toISOString().split('T')[0] })}>
//                     <Text className="text-[#471718] text-xl">Skip</Text>
//                 </TouchableOpacity>
//             </View>

//             <View className="flex-1 items-center" style={{ position: 'absolute', top: 120, width: '100%' }}>
//                 <Text className="text-xl">Good Evening! {'\n'} What would you like to journal about today?</Text>
//             </View>
//         </ImageBackground>
//     )
// }

// const styles = StyleSheet.create({
//     buttonContainer: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     circleButton: {
//         width: 150,
//         height: 150,
//         borderRadius: 70,
//         borderWidth: 8,
//         borderColor: '#FFEFBD',
//     },
//     firstButton: {
//         position: 'absolute',
//         top: 220,
//         left: 120,
//     },
//     secondButton: {
//         position: 'absolute',
//         top: 390,
//         left: 120,
//     },
//     thirdButton: {
//         position: 'absolute',
//         top: 560,
//         left: 120,
//     },
//     overlayImage: {
//         position: 'absolute',
//         top: 200,
//         left: 100,
//         right: 0,
//         bottom: 0,
//         resizeMode: 'contain', // Adjust as needed
//     },
// })

// export default RoseBudThorn

import usePathStore from './PathStore';
import { useState } from 'react';
import { useRouter } from 'expo-router';

import { View, Text, Image, ImageBackground, TouchableOpacity, StyleSheet } from 'react-native'



export default function RoseBudThorn() {
    const [buttonColors, setButtonColors] = useState({
        firstButton: 'transparent',
        secondButton: 'transparent',
        thirdButton: 'transparent',
    });

    const { selectedPages, addPage, removePage } = usePathStore(); // Access Zustand store
    const router = useRouter();

    const handlePress = (button: 'firstButton' | 'secondButton' | 'thirdButton', page: string) => {
        setButtonColors((prevColors) => ({
            ...prevColors,
            [button]: prevColors[button] === 'transparent' ? '#FFEFBD' : 'transparent',
        }));

        // addPage(page);

        if (selectedPages.includes(page)) {
            removePage(page); // Remove page from Zustand store
            console.log('remove pages');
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
                            // const nextIndex = (currentIndex + 1) % selectedPages.length; // Calculate the next index
                            // usePathStore.setState({ currentIndex: nextIndex }); // Update Zustand store with the next index
                            router.push(`/screens/Rose-Bud-Thorn/${nextPage}`); // Navigate to the current page
                        } else {
                            alert('Please select at least one option.');
                        }
                    }}
                >
                    <Text className="text-[#471718] text-xl">Next</Text>
                </TouchableOpacity>
            </View>

            <View style={{ position: 'absolute', bottom: 50, left: 320, width: '100%' }}>
                <TouchableOpacity
                    onPress={() =>
                        router.push('/screens/JournalEntry')
                    }
                >
                    <Text className="text-[#471718] text-xl">Skip</Text>
                </TouchableOpacity>
            </View>

            <View className="flex-1 items-center" style={{ position: 'absolute', top: 120, width: '100%' }}>
                <Text className="text-xl">Good Evening! {'\n'} What would you like to journal about today?</Text>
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
