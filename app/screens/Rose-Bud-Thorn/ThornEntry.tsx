// import { useRouter, useLocalSearchParams } from 'expo-router';
// import usePathStore from '../PathStore';
// import { View, Text, TouchableOpacity } from 'react-native';

// export default function ThornEntry() {
//   const router = useRouter();
//   const { entryName } = useLocalSearchParams();
//   const { selectedPages, currentIndex, setCurrentIndex } = usePathStore();

//   const goNext = () => {
//     if (currentIndex < selectedPages.length - 1) {
      
//       router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex + 1]}`);
//       setCurrentIndex(currentIndex + 1);
//     } else {
//       router.push('/screens/Rose-Bud-Thorn/Summary'); // End of flow
//     }
//   };

//   const goBack = () => {
//     if (currentIndex > 0) {
//       console.log(currentIndex);
//       setCurrentIndex(currentIndex - 1);
//       router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex - 1]}`);
//     } else {
//       router.back(); //a Go back to selection screen
//     }
//   };

//   return (
//     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFCED' }}>
//       <Text>Thorn Entry</Text>
//       <TouchableOpacity onPress={goBack}>
//         <Text>Back</Text>
//       </TouchableOpacity>
//       <TouchableOpacity onPress={goNext}>
//         <Text>Next</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

// import { useRouter, useLocalSearchParams } from 'expo-router';
// import usePathStore from '../PathStore';
// import { View, Text, TouchableOpacity } from 'react-native';

// export default function RoseEntry() {
//   const router = useRouter();
//   const { entryName } = useLocalSearchParams();
//   const { selectedPages, currentIndex, setCurrentIndex } = usePathStore();

//   const goNext = () => {
    
//     if (currentIndex < selectedPages.length - 1) {
      
//       console.log(currentIndex);
//       console.log("WHAT IS HAPPENING");
//    //  console.log(selectedPages.length);
//       setCurrentIndex(currentIndex + 1);
//       router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex + 1]}`);
      
      
//     } else {
//       router.replace('/screens/Rose-Bud-Thorn/Summary'); // End of flow
//     }
//   };

//   const goBack = () => {
//     if (currentIndex > 0) {
//       console.log(currentIndex);
//       setCurrentIndex(currentIndex - 1);
//       router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex - 1]}`);
//     } else {
//       router.back(); // Go back to selection screen
//     }
//   };

//   return (
//     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFCED' }}>
//       <Text>Rose Entry</Text>
//       <TouchableOpacity onPress={goBack}>
//         <Text>Back</Text>
//       </TouchableOpacity>
//       <TouchableOpacity onPress={goNext}>
//         <Text>Next</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

import { useRouter, useLocalSearchParams } from 'expo-router';
import usePathStore from '../PathStore';
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native';

import React, { useState } from 'react';

export default function ThornEntry() {
    const router = useRouter();
    const { entryName } = useLocalSearchParams();
    const { selectedPages, currentIndex, setCurrentIndex } = usePathStore();
    const [inputValue, setInputValue] = useState('');

    const goNext = () => {
        if (currentIndex < selectedPages.length - 1) {
            console.log("Bud", currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex + 1]}`);
            setCurrentIndex(currentIndex + 1);
        } else {
            router.replace('/screens/Rose-Bud-Thorn/Summary'); // End of flow
        }
    };

    const goBack = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            console.log(currentIndex);
            router.replace(`/screens/Rose-Bud-Thorn/${selectedPages[currentIndex - 1]}`);
        } else {
            router.back(); // Go back to selection screen
        }
    };

    return (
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
                <View style={{ width: 200, height: 200, justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
                    <Image
                        source={require('../../../assets/thorn-circle.png')}
                        style={{ width: 200, height: 200, position: 'absolute' }}
                        resizeMode="contain"
                    />
                    <Image
                        source={require('../../../assets/thorn-write-icon.png')}
                        style={{ width: 100, height: 100, position: 'absolute', top: 40 }}
                        resizeMode="contain"
                    />
                </View>
                <TextInput
                    style={{
                        marginTop: 40,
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
                    value={inputValue}
                    onChangeText={setInputValue}
                    placeholder="Type here"
                    multiline
                    numberOfLines={5}
                />
                <TouchableOpacity onPress={goNext}><Text>Next</Text></TouchableOpacity>
                <TouchableOpacity onPress={goBack}><Text>Back</Text></TouchableOpacity>
            </View>

        </View>
    );
}

