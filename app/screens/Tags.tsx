import AddTagModal from 'components/AddTagModal';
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
      <AddTagModal
        visible={showAddModal}
        newTagText={newTagText}
        setNewTagText={setNewTagText}
        onCancel={() => {
          setShowAddModal(false);
          setNewTagText('');
        }}
        onAdd={addNewTag}
      />
    </View>
  );
};

export default ClickableTags;