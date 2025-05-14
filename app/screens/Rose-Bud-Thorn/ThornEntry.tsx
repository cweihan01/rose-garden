import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router';
import usePathStore from '../PathStore';

const ThornEntry = () => {
    const getSelectedPages = usePathStore((state) => state.getSelectedPages);
    const router = useRouter();

    return (
        <View className="flex-1 justify-center items-center">
            <Text>ThornEntry</Text>
            <TouchableOpacity
                onPress={() => {
                    const selectedPages = getSelectedPages();
                    if (selectedPages.length > 0) {
                        const nextPage = selectedPages[0]; // Get the first page in the selectedPages array
                        const remainingPages = selectedPages.slice(1); // Get the remaining pages
                        usePathStore.setState({ selectedPages: remainingPages }); // Update Zustand store with remaining pages
                        router.push(`/screens/Rose-Bud-Thorn/${nextPage}`); // Navigate to the first page
                    } else {
                        router.push('../JournalEntry')
                    }
                }}
            >
                <Text>Next</Text>
            </TouchableOpacity>
            <TouchableOpacity
                onPress={() => router.back()}
            >
               <Text>Back</Text>
            </TouchableOpacity>
        </View>
    )
}

export default ThornEntry