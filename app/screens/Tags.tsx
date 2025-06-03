import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Modal } from 'react-native';

type Props = {
  setSelectedTags: (tags: string[]) => void;
};

const ClickableTags = ({setSelectedTags} : Props ) => {
  const [childSelectedTags, setChildSelectedTags] = useState<Set<string>>(new Set());
  const [availableTags, setAvailableTags] = useState<string[]>([
    'Happy', 'Sad', 'Excited', 'Anxious', 'Grateful', 'Stressed', 'Peaceful', 'Creative'
  ]);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTagText, setNewTagText] = useState<string>('');

  const toggleTag = (tag: string) => {
    const newSelectedTags = new Set(childSelectedTags);
    if (newSelectedTags.has(tag)) {
      newSelectedTags.delete(tag);
    } else {
      newSelectedTags.add(tag);
    }
    setSelectedTags([...newSelectedTags]);
    setChildSelectedTags(newSelectedTags);
  };

   const addNewTag = () => {
    const trimmedText = newTagText.trim();
    console.log('Adding tag:', trimmedText); // Debug log
    console.log('Current tags:', availableTags); // Debug log
    
    if (trimmedText && !availableTags.includes(trimmedText)) {
      setAvailableTags(prevTags => [...prevTags, trimmedText]);
      setNewTagText('');
      setShowAddModal(false);
      console.log('Tag added successfully'); // Debug log
    } else {
      console.log('Tag not added - either empty or duplicate'); // Debug log
    }
  };

  const getSelectedTagsArray = (): string[] => {
    return Array.from(childSelectedTags);
  };

  return (
    <View className="mb-5">
      {/* Tags Container */}
      <View className="flex-row flex-wrap gap-2 mb-4">
        {availableTags.map((tag, index) => {
          const isSelected = childSelectedTags.has(tag);
          return (
            <TouchableOpacity
              key={index}
              onPress={() => toggleTag(tag)}
              className={`px-3 py-2 rounded-full border-2 ${
                isSelected 
                  ? 'bg-secondary border-darkBrown' 
                  : 'bg-gray-100 border-gray-300'
              }`}
            >
              <Text 
                className={`font-medium ${
                  isSelected ? 'text-white' : 'text-gray-700'
                }`}
                style={{ fontFamily: 'Fredoka' }}
              >
                {tag}
              </Text>
            </TouchableOpacity>
          );
        })}
        
        {/* Add Tag Button */}
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          className="px-3 py-2 rounded-full border-2 border-dashed border-gray-400 bg-gray-50"
        >
          <Text className="font-medium text-gray-600" style={{ fontFamily: 'Fredoka' }}>
            + Add Tag
          </Text>
        </TouchableOpacity>
      </View>

      {/* Add Tag Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="fade"
      >
        <View 
          className="flex-1 items-center pt-40"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
        >
          <View className="bg-white rounded-[15] shadow-lg p-6 w-80 mt-40 border-[1.5px] border-darkBrown">
            <Text className="text-lg text-darkBrown font-semibold mb-4 text-center" style={{ fontFamily: 'Fredoka' }}>
              Add New Tag
            </Text>
            
            <TextInput
              value={newTagText}
              onChangeText={setNewTagText}
              placeholder="Enter tag name..."
              placeholderTextColor="gray"
              className="text-darkBrown border-[1.5px] border-darkBrown rounded-lg px-4 py-3 mb-4"
              style={{ fontFamily: 'Fredoka' }}
              maxLength={20}
              autoFocus={true}
            />
            
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(false);
                  setNewTagText('');
                }}
                className="flex-1 bg-gray-200 rounded-lg py-3 border-[1.5px] border-darkBrown"
              >
                <Text className="text-center font-medium text-gray-700" style={{ fontFamily: 'Fredoka' }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={addNewTag}
                className="flex-1 bg-secondary rounded-lg py-3 border-[1.5px] border-darkBrown"
              >
                <Text className="text-center font-medium text-white" style={{ fontFamily: 'Fredoka' }}>
                  Add Tag
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ClickableTags;