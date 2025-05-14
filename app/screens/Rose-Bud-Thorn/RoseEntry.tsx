import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router';
import usePathStore from '../PathStore';

const RoseEntry = () => {
    const getSelectedPages = usePathStore((state) => state.getSelectedPages);
    const router = useRouter();

    return (
        <View className="flex-1 justify-center items-center">
            <Text>RoseEntry</Text>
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
        </View>
    );
};

export default RoseEntry;


// className="py-4 px-6 w-[100px] bg-[#FFEFBD] rounded-full border-[1.5px] border-[#471718] items-center justify-center"
// onPress={() => {
//     if (selectedPages.length > 0) {
//         const nextPage = selectedPages[0]; // Get the first page in the selectedPages array
//         const remainingPages = selectedPages.slice(1); // Get the remaining pages
//         usePathStore.setState({ selectedPages: remainingPages }); // Update Zustand store with remaining pages
//         router.push(`/screens/Rose-Bud-Thorn/${nextPage}`); // Navigate to the first page
//     } else {
//         alert('Please select at least one option.');
//     }
// }}