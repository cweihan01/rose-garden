// File: AddTagModal.tsx
import React from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';

type AddTagModalProps = {
  visible: boolean;
  newTagText: string;
  setNewTagText: (text: string) => void;
  onCancel: () => void;
  onAdd: () => void;
};

export default function AddTagModal({
  visible,
  newTagText,
  setNewTagText,
  onCancel,
  onAdd,
}: AddTagModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}>
        <View className="border-darkBrown w-80 rounded-2xl border-2 bg-white p-6 shadow-lg">
          <Text
            className="text-darkBrown mb-4 text-center text-lg font-semibold"
            style={{ fontFamily: 'Fredoka' }}>
            Add New Tag
          </Text>

          <TextInput
            value={newTagText}
            onChangeText={setNewTagText}
            placeholder="Enter tag name..."
            placeholderTextColor="gray"
            className="text-darkBrown border-darkBrown mb-4 rounded-lg border-[1.5px] px-4 py-3"
            style={{ fontFamily: 'Fredoka' }}
            maxLength={20}
            autoFocus
          />

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              className="border-darkBrown flex-1 rounded-lg border-[1.5px] bg-gray-200 py-3">
              <Text
                className="text-center font-medium text-gray-700"
                style={{ fontFamily: 'Fredoka' }}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onAdd}
              className="border-darkBrown flex-1 rounded-lg border-[1.5px] bg-secondary py-3">
              <Text
                className="text-center font-medium text-white"
                style={{ fontFamily: 'Fredoka' }}>
                Add Tag
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
